const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DEFAULT_LPG_LIFESPAN_DAYS = 42; // Typical 14.2kg domestic cylinder estimate

/**
 * Returns whole calendar days from `now` until `targetDate` (in UTC).
 * Positive = future, 0 = today, negative = past.
 */
export function daysUntil(targetDate, now = new Date()) {
  if (!targetDate) return null;

  const target = new Date(targetDate);
  if (Number.isNaN(target.getTime())) return null;

  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());

  return Math.round((targetUtc - todayUtc) / MS_PER_DAY);
}

/**
 * Estimates average daily usage from consumptionHistory.
 * Falls back to the manually entered `avgDailyConsumption` when history is empty.
 */
export function calculateAvgDailyConsumption(item, now = new Date()) {
  const history = Array.isArray(item.consumptionHistory) ? item.consumptionHistory : [];
  const validEntries = history
    .filter((entry) => entry && entry.amount > 0 && entry.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (validEntries.length >= 2) {
    const totalUsed = validEntries.reduce((sum, entry) => sum + Number(entry.amount), 0);
    const firstDateMs = new Date(validEntries[0].date).getTime();
    const daysElapsed = Math.max(1, (now.getTime() - firstDateMs) / MS_PER_DAY);
    const computedRate = totalUsed / daysElapsed;

    if (Number.isFinite(computedRate) && computedRate > 0) {
      return Number(computedRate.toFixed(3));
    }
  }

  if (validEntries.length === 1) {
    const firstDateMs = new Date(validEntries[0].date).getTime();
    const daysElapsed = Math.max(1, (now.getTime() - firstDateMs) / MS_PER_DAY);

    if (daysElapsed <= 30) {
      const computedRate = Number(validEntries[0].amount) / daysElapsed;
      const manualRate = Number(item.avgDailyConsumption) || computedRate;
      return Number(Math.min(computedRate, manualRate).toFixed(3));
    }
  }

  const manualRate = Number(item.avgDailyConsumption);
  return manualRate > 0 ? manualRate : 0;
}

/**
 * Estimates how many days an item will last at the given daily usage rate.
 * Returns null if the usage rate is 0 (unknown).
 */
export function estimateDaysToRunOut(quantity, avgDailyConsumption) {
  const qty = Number(quantity);
  const rate = Number(avgDailyConsumption);

  if (!Number.isFinite(qty) || qty <= 0) return 0;
  if (!Number.isFinite(rate) || rate <= 0) return null;

  return Math.max(0, Math.round(qty / rate));
}

/**
 * Adds computed status flags (expiry countdown, run-out estimate, low-stock)
 * to a MongoDB InventoryItem document or plain object.
 */
export function enrichInventoryItem(item, expiryWarningDays = 4, now = new Date()) {
  const plainItem = typeof item.toObject === 'function' ? item.toObject() : { ...item };

  const daysToExpiry = daysUntil(plainItem.expiryDate, now);
  const avgDailyConsumption = calculateAvgDailyConsumption(plainItem, now);
  const estimatedDaysToRunOut = estimateDaysToRunOut(plainItem.quantity, avgDailyConsumption);

  const isExpired = daysToExpiry !== null && daysToExpiry < 0;
  const isExpiringSoon =
    daysToExpiry !== null && daysToExpiry >= 0 && daysToExpiry <= expiryWarningDays;
  const isLowStock = Number(plainItem.quantity) <= Number(plainItem.minStock);
  const isRunningOutSoon = estimatedDaysToRunOut !== null && estimatedDaysToRunOut <= 5;

  let status = 'healthy';
  if (isExpired) {
    status = 'expired';
  } else if (isExpiringSoon) {
    status = 'expiring';
  } else if (isLowStock || isRunningOutSoon) {
    status = 'low';
  }

  return {
    ...plainItem,
    daysToExpiry,
    avgDailyConsumption,
    estimatedDaysToRunOut,
    isExpired,
    isExpiringSoon,
    isLowStock,
    isRunningOutSoon,
    status,
  };
}

/**
 * Calculates average LPG cylinder lifespan from past completed cylinders
 * and estimates when the active cylinder should be booked and replaced.
 */
export function computeLpgForecast(cylinders, leadBookingDays = 5, now = new Date()) {
  if (!Array.isArray(cylinders) || cylinders.length === 0) {
    return {
      activeCylinder: null,
      averageLifespanDays: DEFAULT_LPG_LIFESPAN_DAYS,
      daysUsed: 0,
      estimatedDaysRemaining: null,
      estimatedDepletionDate: null,
      recommendedBookingDate: null,
      usagePercentage: 0,
      historyCount: 0,
      shouldBookNow: false,
    };
  }

  // Sort newest installation first.
  const sorted = [...cylinders].sort(
    (a, b) => new Date(b.installedDate) - new Date(a.installedDate)
  );

  // Measure duration of completed cylinders (ignore unrealistic outliers < 7 or > 180 days).
  const completedLifespans = sorted
    .filter((cyl) => cyl.status === 'empty' && cyl.emptyDate && cyl.installedDate)
    .map((cyl) => {
      const durationMs = new Date(cyl.emptyDate).getTime() - new Date(cyl.installedDate).getTime();
      return Math.round(durationMs / MS_PER_DAY);
    })
    .filter((days) => days >= 7 && days <= 180);

  let averageLifespanDays = DEFAULT_LPG_LIFESPAN_DAYS;
  if (completedLifespans.length > 0) {
    const totalDays = completedLifespans.reduce((sum, days) => sum + days, 0);
    averageLifespanDays = Math.round(totalDays / completedLifespans.length);
  }

  const activeCylinder = sorted.find((cyl) => cyl.status === 'active') || sorted[0];
  const installedMs = new Date(activeCylinder.installedDate).getTime();
  const daysUsed = Math.max(0, Math.floor((now.getTime() - installedMs) / MS_PER_DAY));
  const estimatedDaysRemaining = Math.max(0, averageLifespanDays - daysUsed);

  const estimatedDepletionDate = new Date(installedMs + averageLifespanDays * MS_PER_DAY);
  const recommendedBookingDate = new Date(
    estimatedDepletionDate.getTime() - leadBookingDays * MS_PER_DAY
  );
  const usagePercentage = Math.min(
    100,
    Math.round((daysUsed / Math.max(1, averageLifespanDays)) * 100)
  );

  return {
    activeCylinder,
    averageLifespanDays,
    daysUsed,
    estimatedDaysRemaining,
    estimatedDepletionDate,
    recommendedBookingDate,
    usagePercentage,
    historyCount: completedLifespans.length,
    shouldBookNow: estimatedDaysRemaining <= leadBookingDays,
  };
}

/**
 * Advances a recurring reminder's due date by one cycle.
 * Returns null for one-time ("none") reminders.
 */
export function advanceRecurringDate(date, recurrence) {
  const next = new Date(date);

  switch (recurrence) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      return next;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      return next;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      return next;
    case 'quarterly':
      next.setMonth(next.getMonth() + 3);
      return next;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      return next;
    default:
      return null;
  }
}

/**
 * Formats a Date into YYYY-MM (used as the Budget month key).
 */
export function currentMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}
