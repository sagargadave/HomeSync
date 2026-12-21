import mongoose from 'mongoose';

const savedRecipeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, default: '' },
    cookingTimeMinutes: { type: Number, min: 1, default: 30 },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    servings: { type: Number, min: 1, default: 2 },
    spiceLevel: { type: String, enum: ['Mild', 'Medium', 'Spicy'], default: 'Medium' },
    dietaryTag: { type: String, trim: true, default: 'Vegetarian' },
    ingredientsUsed: {
      type: [
        {
          name: String,
          quantity: String,
          isExpiringSoon: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    missingIngredients: {
      type: [
        {
          name: String,
          quantity: String,
          substitute: String,
        },
      ],
      default: [],
    },
    instructions: { type: [String], default: [] },
    wasteReductionTip: { type: String, default: '' },
    source: {
      type: String,
      enum: ['gemini'],
      default: 'gemini',
    },
  },
  { timestamps: true }
);

export const SavedRecipe = mongoose.model('SavedRecipe', savedRecipeSchema);
