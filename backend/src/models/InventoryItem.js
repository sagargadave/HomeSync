import mongoose from 'mongoose';

const consumptionEntrySchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0.01 },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const inventoryItemSchema = new mongoose.Schema(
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
      required: true,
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
    quantity: { type: Number, required: true, min: 0 },
    unit: {
      type: String,
      required: true,
      enum: ['g', 'kg', 'ml', 'L', 'pcs', 'pack', 'dozen', 'bottle'],
      default: 'pcs',
    },
    minStock: { type: Number, required: true, min: 0, default: 1 },
    location: {
      type: String,
      enum: ['Pantry', 'Fridge', 'Freezer', 'Utility', 'Kitchen Counter'],
      default: 'Pantry',
    },
    expiryDate: { type: Date, default: null },
    unitCost: { type: Number, min: 0, default: 0 },
    avgDailyConsumption: { type: Number, min: 0, default: 0 },
    consumptionHistory: { type: [consumptionEntrySchema], default: [] },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

inventoryItemSchema.index({ name: 'text', category: 1 });
inventoryItemSchema.index({ userId: 1, expiryDate: 1 });

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
