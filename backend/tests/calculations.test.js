import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceRecurringDate,
  calculateAvgDailyConsumption,
  computeLpgForecast,
  daysUntil,
  enrichInventoryItem,
  estimateDaysToRunOut,
} from '../src/utils/calculations.js';
import { buildRecipePrompt } from '../src/services/geminiService.js';

test('daysUntil calculates positive, zero, and negative whole days accurately', () => {
  const now = new Date('2026-12-19T12:00:00Z');
  assert.equal(daysUntil('2026-12-21T08:00:00Z', now), 2);
  assert.equal(daysUntil('2026-12-19T23:00:00Z', now), 0);
  assert.equal(daysUntil('2026-12-17T08:00:00Z', now), -2);
  assert.equal(daysUntil(null, now), null);
});

test('estimateDaysToRunOut handles zero quantity, valid rates, and zero rate', () => {
  assert.equal(estimateDaysToRunOut(0, 0.5), 0);
  assert.equal(estimateDaysToRunOut(500, 100), 5);
  assert.equal(estimateDaysToRunOut(10, 0), null);
});

test('calculateAvgDailyConsumption computes rate from history and falls back cleanly', () => {
  const now = new Date('2026-12-19T00:00:00Z');
  const itemWithHistory = {
    avgDailyConsumption: 100,
    consumptionHistory: [
      { amount: 200, date: new Date('2026-12-15T00:00:00Z') },
      { amount: 200, date: new Date('2026-12-17T00:00:00Z') },
    ],
  };
  assert.equal(calculateAvgDailyConsumption(itemWithHistory, now), 100);

  const fallbackItem = { avgDailyConsumption: 0.25, consumptionHistory: [] };
  assert.equal(calculateAvgDailyConsumption(fallbackItem, now), 0.25);
});

test('enrichInventoryItem flags expired, expiring, low-stock, and healthy states', () => {
  const now = new Date('2026-12-19T10:00:00Z');

  const tomatoes = enrichInventoryItem(
    { name: 'Tomatoes', quantity: 500, minStock: 300, expiryDate: '2026-12-21T00:00:00Z' },
    4,
    now
  );
  assert.equal(tomatoes.isExpiringSoon, true);
  assert.equal(tomatoes.isExpired, false);
  assert.equal(tomatoes.status, 'expiring');

  const onions = enrichInventoryItem(
    { name: 'Onions', quantity: 300, minStock: 600, expiryDate: '2026-12-30T00:00:00Z' },
    4,
    now
  );
  assert.equal(onions.isLowStock, true);
  assert.equal(onions.status, 'low');

  const expiredMilk = enrichInventoryItem(
    { name: 'Milk', quantity: 1, minStock: 1, expiryDate: '2026-12-18T00:00:00Z' },
    4,
    now
  );
  assert.equal(expiredMilk.isExpired, true);
  assert.equal(expiredMilk.status, 'expired');
});

test('computeLpgForecast derives average lifespan and booking alert from history', () => {
  const now = new Date('2026-12-19T00:00:00Z');
  const cylinders = [
    {
      label: 'C1',
      status: 'empty',
      installedDate: new Date('2026-08-20T00:00:00Z'),
      emptyDate: new Date('2026-09-29T00:00:00Z'), // 40 days
    },
    {
      label: 'C2',
      status: 'empty',
      installedDate: new Date('2026-09-29T00:00:00Z'),
      emptyDate: new Date('2026-11-12T00:00:00Z'), // 44 days
    },
    {
      label: 'C3',
      status: 'active',
      installedDate: new Date('2026-11-12T00:00:00Z'), // 37 days used
    },
  ];

  const forecast = computeLpgForecast(cylinders, 5, now);
  assert.equal(forecast.averageLifespanDays, 42);
  assert.equal(forecast.daysUsed, 37);
  assert.equal(forecast.estimatedDaysRemaining, 5);
  assert.equal(forecast.shouldBookNow, true);
  assert.equal(forecast.historyCount, 2);
});

test('advanceRecurringDate moves dates forward accurately', () => {
  const base = new Date('2026-01-10T00:00:00Z');
  assert.equal(advanceRecurringDate(base, 'weekly').toISOString().slice(0, 10), '2026-01-17');
  assert.equal(advanceRecurringDate(base, 'monthly').toISOString().slice(0, 10), '2026-02-10');
  assert.equal(advanceRecurringDate(base, 'none'), null);
});

test('Gemini prompt builder prioritizes expiring tomatoes example', () => {
  const availableIngredients = [
    { name: 'Tomatoes', quantity: 500, unit: 'g' },
    { name: 'Potatoes', quantity: 1, unit: 'kg' },
    { name: 'Onions', quantity: 500, unit: 'g' },
    { name: 'Rice', quantity: 2, unit: 'kg' },
  ];
  const expiringSoon = [{ name: 'Tomatoes', quantity: 500, unit: 'g', daysToExpiry: 2 }];
  const preferences = {
    dietaryPreferences: ['Vegetarian'],
    spiceLevel: 'Medium',
    maxCookingTime: 30,
    servings: 2,
    cuisinePreference: 'Indian / Home-style',
  };

  const prompt = buildRecipePrompt({ availableIngredients, expiringSoon, preferences });
  assert.match(prompt, /Tomatoes: 500 g \(expires in 2 days\)/);
  assert.match(prompt, /Vegetarian/);
  assert.match(prompt, /30 minutes/);
});

test('onlyAvailableItems enforces strict pantry-only rule in Gemini prompt', () => {
  const availableIngredients = [
    { name: 'Tomatoes', quantity: 500, unit: 'g' },
    { name: 'Potatoes', quantity: 1, unit: 'kg' },
  ];
  const expiringSoon = [{ name: 'Tomatoes', quantity: 500, unit: 'g', daysToExpiry: 2 }];
  const preferences = {
    dietaryPreferences: ['Vegetarian'],
    spiceLevel: 'Medium',
    maxCookingTime: 30,
    servings: 2,
    cuisinePreference: 'Indian / Home-style',
    onlyAvailableItems: true,
  };

  const prompt = buildRecipePrompt({ availableIngredients, expiringSoon, preferences });
  assert.match(prompt, /STRICT MODE: Only use ingredients listed/);
});
