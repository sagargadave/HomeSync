import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    passwordHash: {
      type: String,
      required: true,
      // Excluded from queries by default so hashes never leak in API responses.
      select: false,
    },
    householdName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'My HomeSync Household',
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
