import mongoose from 'mongoose';

const shoppingItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      enum: [
        'Vegetables',
        'Fruits',
        'Dairy',
        'Grains & Staples',
        'Spices & Oils',
        'Proteins',
        'Beverages',
        'Snacks',
        'Household',
        'Other',
      ],
      default: 'Other',
    },
    quantity: { type: Number, required: true, min: 0.01, default: 1 },
    unit: {
      type: String,
      enum: ['g', 'kg', 'ml', 'L', 'pcs', 'pack', 'dozen', 'bottle'],
      default: 'pcs',
    },
    estimatedCost: { type: Number, min: 0, default: 0 },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    purchased: { type: Boolean, default: false },
    purchasedAt: { type: Date, default: null },
    source: {
      type: String,
      enum: ['manual', 'auto-low-stock', 'auto-expiring', 'auto-runout'],
      default: 'manual',
    },
    reason: { type: String, trim: true, maxlength: 160, default: '' },
    inventoryItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryItem',
      default: null,
    },
  },
  { timestamps: true }
);

shoppingItemSchema.index({ userId: 1, purchased: 1, priority: 1 });

export const ShoppingItem = mongoose.model('ShoppingItem', shoppingItemSchema);
