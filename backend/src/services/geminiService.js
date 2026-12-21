import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { RECIPE_RESPONSE_SCHEMA } from './recipeSchema.js';

/**
 * Checks whether a real Gemini API key is configured in backend/.env.
 */
export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey !== 'your_gemini_api_key_here');
}

/**
 * Builds the plain-text prompt sent to Google Gemini, including
 * live inventory items, expiring-soon priorities, and user preferences.
 */
export function buildRecipePrompt({ availableIngredients, expiringSoon, preferences }) {
  const availableLines = availableIngredients.map(
    (item) => `- ${item.name}: ${item.quantity} ${item.unit}`
  );
  const availableText = availableLines.join('\n');

  const expiringLines = expiringSoon.map((item) => {
    const dayLabel = item.daysToExpiry === 1 ? 'day' : 'days';
    return `- ${item.name}: ${item.quantity} ${item.unit} (expires in ${item.daysToExpiry} ${dayLabel})`;
  });
  const expiringText =
    expiringLines.length > 0 ? expiringLines.join('\n') : '- None expiring immediately';

  const dietaryText =
    preferences.dietaryPreferences?.length > 0
      ? preferences.dietaryPreferences.join(', ')
      : 'No specific restriction';

  const extraNotesLine = preferences.extraNotes
    ? `- Extra notes: ${preferences.extraNotes}`
    : '';

  const onlyAvailableRule = preferences.onlyAvailableItems
    ? '4. STRICT MODE: Only use ingredients listed in "Available ingredients" (plus water and salt). Do NOT require any unowned main ingredients. Return an empty array [] for missingIngredients.'
    : '4. For every missing ingredient (other than salt, water, basic oil), suggest a quantity and substitute.';

  return `You are a practical, waste-conscious household chef assistant for the HomeSync app.

Suggest 3 distinct, realistic, delicious recipes based on the household's actual inventory.

Available ingredients:
${availableText}

Expiring soon (PRIORITIZE using these first to prevent food waste):
${expiringText}

Household preferences:
- Dietary preferences: ${dietaryText}
- Spice level: ${preferences.spiceLevel}
- Maximum cooking time: ${preferences.maxCookingTime} minutes
- Servings: ${preferences.servings}
- Cuisine style: ${preferences.cuisinePreference}
${extraNotesLine}

Rules:
1. Respect all dietary preferences strictly.
2. Keep cookingTimeMinutes <= ${preferences.maxCookingTime}.
3. Mark any ingredient in ingredientsUsed from the expiring soon list with isExpiringSoon: true.
${onlyAvailableRule}
5. Provide 4–7 clear step-by-step instructions.
6. Include a short wasteReductionTip explaining how the dish reduces food waste.
7. Return valid JSON matching the requested schema.`;
}

/**
 * Generates personalized recipes using Google Gemini API only.
 * Throws a clear ApiError when GEMINI_API_KEY is missing or the API call fails.
 */
export async function generateRecipeRecommendations({
  availableIngredients,
  expiringSoon,
  preferences,
}) {
  if (!isGeminiConfigured()) {
    throw new ApiError(
      503,
      'Google Gemini API is not configured. Set GEMINI_API_KEY in backend/.env and restart the server.'
    );
  }

  const prompt = buildRecipePrompt({ availableIngredients, expiringSoon, preferences });

  try {
    const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: RECIPE_RESPONSE_SCHEMA,
        temperature: 0.7,
      },
    });

    if (!response?.text) {
      throw new Error('Empty response received from Gemini API');
    }

    const parsed = JSON.parse(response.text);
    if (!parsed || !Array.isArray(parsed.recipes) || parsed.recipes.length === 0) {
      throw new Error('Gemini API returned unexpected JSON structure');
    }

    return {
      summary: parsed.summary || 'Personalized recipes generated with Google Gemini.',
      recipes: parsed.recipes,
      source: 'gemini',
      model: env.geminiModel,
    };
  } catch (error) {
    console.error('[Gemini Service Error]', error.message);
    throw new ApiError(
      502,
      `Google Gemini API request failed: ${error.message}`
    );
  }
}
