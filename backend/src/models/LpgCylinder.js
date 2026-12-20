import mongoose from 'mongoose';

const lpgCylinderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: { type: String, trim: true, default: 'Kitchen 14.2kg Cylinder' },
    weightKg: { type: Number, min: 1, default: 14.2 },
    installedDate: { type: Date, required: true },
    emptyDate: { type: Date, default: null },
    cost: { type: Number, min: 0, default: 900 },
    status: {
      type: String,
      enum: ['active', 'empty'],
      default: 'active',
    },
    provider: { type: String, trim: true, default: 'Indane / HP / Bharat Gas' },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

lpgCylinderSchema.index({ userId: 1, installedDate: -1 });

export const LpgCylinder = mongoose.model('LpgCylinder', lpgCylinderSchema);
