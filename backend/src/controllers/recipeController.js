import { InventoryItem } from '../models/InventoryItem.js';
import { SavedRecipe } from '../models/SavedRecipe.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { enrichInventoryItem } from '../utils/calculations.js';
import { generateRecipeRecommendations, isGeminiConfigured } from '../services/geminiService.js';
import { getOrCreateSettings } from '../services/reminderSyncService.js';
import { env } from '../config/env.js';

export const getRecipeContext = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await getOrCreateSettings(userId);
  const items = await InventoryItem.find({ userId, quantity: { $gt: 0 } }).lean();

  const availableIngredients = items
    .map((item) => enrichInventoryItem(item, settings.expiryWarningDays))
    .filter((item) => !item.isExpired && item.category !== 'Household');

  const expiringSoon = availableIngredients
    .filter((item) => item.isExpiringSoon)
    .sort((a, b) => a.daysToExpiry - b.daysToExpiry);

  res.json({
    success: true,
    data: {
      geminiConfigured: isGeminiConfigured(),
      geminiModel: env.geminiModel,
      availableIngredients,
      expiringSoon,
      defaultPreferences: {
        dietaryPreferences: settings.dietaryPreferences,
        spiceLevel: settings.defaultSpiceLevel,
        maxCookingTime: settings.defaultMaxCookTime,
        servings: settings.membersCount,
      },
    },
  });
});

export const recommendRecipes = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await getOrCreateSettings(userId);
  const items = await InventoryItem.find({ userId, quantity: { $gt: 0 } }).lean();

  const enriched = items
    .map((item) => enrichInventoryItem(item, settings.expiryWarningDays))
    .filter((item) => !item.isExpired && item.category !== 'Household');

  const customList = req.body.customIngredients;
  const availableIngredients =
    Array.isArray(customList) && customList.length > 0
      ? customList.map((name) => {
          const match = enriched.find((item) => item.name.toLowerCase() === name.toLowerCase());
          return match || { name, quantity: 1, unit: 'portion', daysToExpiry: null };
        })
      : enriched;

  const expiringSoon = enriched
    .filter((item) => item.isExpiringSoon)
    .sort((a, b) => a.daysToExpiry - b.daysToExpiry);

  if (availableIngredients.length === 0) {
    throw ApiError.badRequest(
      'Your inventory has no available food items yet. Add ingredients in Smart Inventory before generating recipes.'
    );
  }

  const result = await generateRecipeRecommendations({
    availableIngredients,
    expiringSoon,
    preferences: req.body,
  });

  res.json({
    success: true,
    data: {
      ...result,
      usedInventoryCount: availableIngredients.length,
      expiringPrioritized: expiringSoon.map((item) => ({
        name: item.name,
        daysToExpiry: item.daysToExpiry,
        quantity: item.quantity,
        unit: item.unit,
      })),
    },
  });
});

export const listSavedRecipes = asyncHandler(async (req, res) => {
  const recipes = await SavedRecipe.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: recipes });
});

export const saveRecipe = asyncHandler(async (req, res) => {
  const recipe = await SavedRecipe.create({ ...req.body, userId: req.user._id });
  res.status(201).json({
    success: true,
    message: `Saved "${recipe.title}"`,
    data: recipe,
  });
});

export const deleteSavedRecipe = asyncHandler(async (req, res) => {
  const recipe = await SavedRecipe.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!recipe) throw ApiError.notFound('Saved recipe not found');
  res.json({ success: true, message: `Removed "${recipe.title}"` });
});
