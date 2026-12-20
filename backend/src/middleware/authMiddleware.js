import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Protects private API routes by verifying the JWT sent in:
 * Authorization: Bearer <token>
 *
 * When valid, attaches the authenticated user document to `req.user`.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please sign in.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new ApiError(401, 'Authentication token is missing.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, 'Session expired or invalid token. Please sign in again.');
  }

  const user = await User.findById(decoded.userId).select('-passwordHash');
  if (!user) {
    throw new ApiError(401, 'Account no longer exists. Please sign in again.');
  }

  req.user = user;
  next();
});
