import mongoose from 'mongoose';

const householdSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    householdName: { type: String, trim: true, default: 'My HomeSync Household' },
    currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    membersCount: { type: Number, min: 1, default: 3 },
    defaultMonthlyBudget: { type: Number, min: 0, default: 15000 },
    expiryWarningDays: { type: Number, min: 1, max: 14, default: 4 },
    lpgLeadBookingDays: { type: Number, min: 1, max: 14, default: 5 },
    dietaryPreferences: {
      type: [String],
      default: ['Vegetarian'],
    },
    defaultSpiceLevel: {
      type: String,
      enum: ['Mild', 'Medium', 'Spicy'],
      default: 'Medium',
    },
    defaultMaxCookTime: { type: Number, min: 10, max: 180, default: 30 },
  },
  { timestamps: true }
);

export const HouseholdSettings = mongoose.model('HouseholdSettings', householdSettingsSchema);
