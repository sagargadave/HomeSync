import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HouseholdSettings } from '../models/HouseholdSettings.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Signs a short payload JWT containing only the user's MongoDB id.
 */
function createAccessToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/**
 * Formats a user document into a safe object returned to the frontend.
 */
function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    householdName: user.householdName,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 * Creates a new user account with a bcrypt-hashed password and default household settings.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, householdName } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const displayHouseholdName = householdName?.trim() || `${name.trim()}'s Home`;

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    householdName: displayHouseholdName,
  });

  await HouseholdSettings.create({
    userId: user._id,
    householdName: displayHouseholdName,
  });

  const token = createAccessToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      token,
      user: formatUserResponse(user),
    },
  });
});

/**
 * POST /api/auth/login
 * Verifies user credentials and returns a signed JWT access token.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  // Password hash is hidden by default, so explicitly select it here for verification.
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = createAccessToken(user._id);

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    data: {
      token,
      user: formatUserResponse(user),
    },
  });
});

/**
 * GET /api/auth/me
 * Returns the currently signed-in user's profile based on their Bearer token.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: formatUserResponse(req.user),
    },
  });
});
