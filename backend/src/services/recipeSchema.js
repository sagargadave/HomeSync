/**
 * JSON Schema passed to Google Gemini so it always responds
 * in the exact structure expected by the HomeSync frontend.
 */
export const RECIPE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    summary: { type: 'STRING' },
    recipes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          description: { type: 'STRING' },
          cookingTimeMinutes: { type: 'INTEGER' },
          difficulty: { type: 'STRING', enum: ['Easy', 'Medium', 'Hard'] },
          servings: { type: 'INTEGER' },
          spiceLevel: { type: 'STRING', enum: ['Mild', 'Medium', 'Spicy'] },
          dietaryTag: { type: 'STRING' },
          ingredientsUsed: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                quantity: { type: 'STRING' },
                isExpiringSoon: { type: 'BOOLEAN' },
              },
              required: ['name', 'quantity', 'isExpiringSoon'],
            },
          },
          missingIngredients: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                quantity: { type: 'STRING' },
                substitute: { type: 'STRING' },
              },
              required: ['name', 'quantity', 'substitute'],
            },
          },
          instructions: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
          wasteReductionTip: { type: 'STRING' },
        },
        required: [
          'title',
          'description',
          'cookingTimeMinutes',
          'difficulty',
          'servings',
          'spiceLevel',
          'dietaryTag',
          'ingredientsUsed',
          'missingIngredients',
          'instructions',
          'wasteReductionTip',
        ],
      },
    },
  },
  required: ['summary', 'recipes'],
};
