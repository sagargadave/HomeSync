import { ShoppingItem } from '../models/ShoppingItem.js';
import { InventoryItem } from '../models/InventoryItem.js';
import { Expense } from '../models/Expense.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildShoppingSuggestions } from '../services/shoppingSuggestionService.js';

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

function mapInventoryCategoryToExpense(category) {
  if (category === 'Dairy') return 'Dairy & Fresh';
  if (category === 'Household') return 'Cleaning & Home';
  return 'Groceries';
}

async function restockInventoryFromPurchase(userId, shoppingItem) {
  if (shoppingItem.inventoryItemId) {
    const existing = await InventoryItem.findOne({ _id: shoppingItem.inventoryItemId, userId });
    if (existing) {
      existing.quantity = Number((existing.quantity + shoppingItem.quantity).toFixed(3));
      await existing.save();
      return 'restocked inventory';
    }
  }

  const unitCost =
    shoppingItem.quantity > 0
      ? Number((shoppingItem.estimatedCost / shoppingItem.quantity).toFixed(2))
      : 0;

  await InventoryItem.create({
    userId,
    name: shoppingItem.name,
    category: shoppingItem.category,
    quantity: shoppingItem.quantity,
    unit: shoppingItem.unit,
    minStock: Math.max(1, Math.round(shoppingItem.quantity / 2)),
    unitCost,
  });

  return 'added to inventory';
}

export const listShoppingItems = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { status = 'all' } = req.query;
  const allItems = await ShoppingItem.find({ userId }).sort({ createdAt: -1 }).lean();

  const pendingItems = allItems.filter((item) => !item.purchased);
  const purchasedItems = allItems.filter((item) => item.purchased);
  const sumCost = (list) =>
    Number(list.reduce((total, item) => total + Number(item.estimatedCost || 0), 0).toFixed(2));

  const summary = {
    totalCount: allItems.length,
    pendingCount: pendingItems.length,
    purchasedCount: purchasedItems.length,
    pendingEstimatedCost: sumCost(pendingItems),
    purchasedEstimatedCost: sumCost(purchasedItems),
    totalEstimatedCost: sumCost(allItems),
  };

  let visibleItems = allItems;
  if (status === 'pending') visibleItems = pendingItems;
  if (status === 'purchased') visibleItems = purchasedItems;

  visibleItems = [...visibleItems].sort((a, b) => {
    if (a.purchased !== b.purchased) return a.purchased ? 1 : -1;
    return (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2);
  });

  res.json({ success: true, data: visibleItems, summary });
});

export const getShoppingSuggestions = asyncHandler(async (req, res) => {
  const suggestions = await buildShoppingSuggestions(req.user._id);
  res.json({ success: true, data: suggestions });
});

export const autoGenerateShoppingList = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const suggestions = await buildShoppingSuggestions(userId);
  const records = suggestions.map((item) => ({ ...item, userId }));
  const created = records.length > 0 ? await ShoppingItem.insertMany(records) : [];

  const message =
    created.length > 0
      ? `Added ${created.length} smart recommendation(s) to your shopping list`
      : 'All low-stock and run-out items are already on your list';

  res.status(created.length > 0 ? 201 : 200).json({
    success: true,
    message,
    data: created,
  });
});

export const createShoppingItem = asyncHandler(async (req, res) => {
  const item = await ShoppingItem.create({ ...req.body, userId: req.user._id });
  res.status(201).json({
    success: true,
    message: `${item.name} added to shopping list`,
    data: item,
  });
});

export const updateShoppingItem = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { addToInventory, logExpense, actualCost, ...updates } = req.body;
  const item = await ShoppingItem.findOne({ _id: req.params.id, userId });
  if (!item) throw ApiError.notFound('Shopping item not found');

  const wasAlreadyPurchased = item.purchased;
  Object.assign(item, updates);

  if (typeof updates.purchased === 'boolean') {
    item.purchasedAt = updates.purchased ? new Date() : null;
  }
  await item.save();

  const completedActions = [];
  if (!wasAlreadyPurchased && item.purchased) {
    if (addToInventory) {
      const actionLabel = await restockInventoryFromPurchase(userId, item);
      completedActions.push(actionLabel);
    }

    const expenseAmount = Number(actualCost ?? item.estimatedCost ?? 0);
    if (logExpense && expenseAmount > 0) {
      await Expense.create({
        userId,
        title: `Bought ${item.name}`,
        amount: expenseAmount,
        category: mapInventoryCategoryToExpense(item.category),
        date: new Date(),
        notes: 'Logged automatically from Shopping List',
        relatedInventoryId: item.inventoryItemId || null,
      });
      completedActions.push('logged expense');
    }
  }

  const message =
    completedActions.length > 0
      ? `${item.name} marked purchased (${completedActions.join(' & ')})`
      : `${item.name} updated`;

  res.json({ success: true, message, data: item });
});

export const deleteShoppingItem = asyncHandler(async (req, res) => {
  const item = await ShoppingItem.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!item) throw ApiError.notFound('Shopping item not found');
  res.json({ success: true, message: `${item.name} removed from list` });
});

export const clearPurchasedItems = asyncHandler(async (req, res) => {
  const result = await ShoppingItem.deleteMany({ userId: req.user._id, purchased: true });
  res.json({
    success: true,
    message: `Cleared ${result.deletedCount} purchased item(s)`,
    deletedCount: result.deletedCount,
  });
});
