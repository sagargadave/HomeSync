import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrCreateSettings } from '../services/reminderSyncService.js';
import { isGeminiConfigured } from '../services/geminiService.js';
import { env } from '../config/env.js';

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings(req.user._id);
  res.json({
    success: true,
    data: {
      ...settings.toObject(),
      geminiConfigured: isGeminiConfigured(),
      geminiModel: env.geminiModel,
    },
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings(req.user._id);
  Object.assign(settings, req.body);

  if (req.body.currency) {
    settings.currencySymbol = CURRENCY_SYMBOLS[req.body.currency] || '₹';
  }
  await settings.save();

  res.json({
    success: true,
    message: 'Household settings saved',
    data: settings,
  });
});
