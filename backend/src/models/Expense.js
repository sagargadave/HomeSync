import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 0.01 },
    category: {
      type: String,
      required: true,
      enum: [
        'Groceries',
        'Dairy & Fresh',
        'Utilities & LPG',
        'Cleaning & Home',
        'Personal Care',
        'Dining Out',
        'Maintenance',
        'Other',
      ],
      default: 'Groceries',
    },
    date: { type: Date, required: true, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Card', 'Cash', 'Net Banking', 'Other'],
      default: 'UPI',
    },
    store: { type: String, trim: true, maxlength: 80, default: '' },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
    relatedInventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryItem',
      default: null,
    },
  },
  { timestamps: true }
);

expenseSchema.index({ userId: 1, date: -1, category: 1 });

export const Expense = mongoose.model('Expense', expenseSchema);
