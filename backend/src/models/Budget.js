import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    month: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}$/,
    },
    totalLimit: { type: Number, required: true, min: 0, default: 15000 },
    categoryLimits: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

// Each user can have one budget document per YYYY-MM month.
budgetSchema.index({ userId: 1, month: 1 }, { unique: true });

export const Budget = mongoose.model('Budget', budgetSchema);
