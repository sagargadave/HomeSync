import { Expense } from '../models/Expense.js';
import { Budget } from '../models/Budget.js';
import { currentMonthKey } from '../utils/calculations.js';
import { getOrCreateSettings } from './reminderSyncService.js';

export function getMonthRange(monthKey) {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const start = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 1, 0, 0, 0, 0);
  return { start, end };
}

export async function getExpenseAnalytics(userId, monthKey = currentMonthKey()) {
  const settings = await getOrCreateSettings(userId);
  const { start, end } = getMonthRange(monthKey);

  const [monthExpenses, budgetDoc] = await Promise.all([
    Expense.find({ userId, date: { $gte: start, $lt: end } }).lean(),
    Budget.findOne({ userId, month: monthKey }).lean(),
  ]);

  const totalSpent = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const totalLimit = budgetDoc ? Number(budgetDoc.totalLimit) : Number(settings.defaultMonthlyBudget);
  const categoryLimits = budgetDoc?.categoryLimits
    ? Object.fromEntries(Object.entries(budgetDoc.categoryLimits))
    : {};

  const byCategoryMap = new Map();
  for (const exp of monthExpenses) {
    byCategoryMap.set(exp.category, (byCategoryMap.get(exp.category) || 0) + Number(exp.amount));
  }

  const categoryBreakdown = [...byCategoryMap.entries()]
    .map(([category, amount]) => {
      const limit = Number(categoryLimits[category] || 0);
      return {
        category,
        amount: Number(amount.toFixed(2)),
        percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
        limit,
        utilization: limit > 0 ? Math.round((amount / limit) * 100) : null,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Build 6-month trend ending at requested month
  const [y, m] = monthKey.split('-').map(Number);
  const trendStart = new Date(y, m - 6, 1, 0, 0, 0, 0);
  const trendEnd = end;
  const trendExpenses = await Expense.find({
    userId,
    date: { $gte: trendStart, $lt: trendEnd },
  }).lean();

  const monthlyMap = new Map();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(y, m - 1 - i, 1);
    const key = currentMonthKey(d);
    const label = d.toLocaleString('en-US', { month: 'short' });
    monthlyMap.set(key, { month: key, label, amount: 0 });
  }

  for (const exp of trendExpenses) {
    const key = currentMonthKey(new Date(exp.date));
    if (monthlyMap.has(key)) {
      monthlyMap.get(key).amount += Number(exp.amount);
    }
  }

  const monthlyTrend = [...monthlyMap.values()].map((item) => ({
    ...item,
    amount: Number(item.amount.toFixed(2)),
  }));

  return {
    month: monthKey,
    totalSpent: Number(totalSpent.toFixed(2)),
    totalLimit,
    remainingBudget: Number((totalLimit - totalSpent).toFixed(2)),
    budgetUtilization: totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0,
    transactionCount: monthExpenses.length,
    averageTransaction:
      monthExpenses.length > 0 ? Number((totalSpent / monthExpenses.length).toFixed(2)) : 0,
    categoryLimits,
    categoryBreakdown,
    monthlyTrend,
  };
}
