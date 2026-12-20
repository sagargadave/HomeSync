import { Expense } from '../models/Expense.js';
import { Budget } from '../models/Budget.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { currentMonthKey } from '../utils/calculations.js';
import { getExpenseAnalytics, getMonthRange } from '../services/analyticsService.js';

export const listExpenses = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { month = '', category = '', search = '' } = req.query;
  const filter = { userId };

  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const { start, end } = getMonthRange(month);
    filter.date = { $gte: start, $lt: end };
  }
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (search.trim()) {
    filter.$or = [
      { title: { $regex: search.trim(), $options: 'i' } },
      { store: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();
  res.json({ success: true, data: expenses });
});

export const getExpenseAnalyticsController = asyncHandler(async (req, res) => {
  const month =
    req.query.month && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : currentMonthKey();

  const analytics = await getExpenseAnalytics(req.user._id, month);
  res.json({ success: true, data: analytics });
});

export const createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create({ ...req.body, userId: req.user._id });
  res.status(201).json({
    success: true,
    message: 'Expense recorded',
    data: expense,
  });
});

export const updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );
  if (!expense) throw ApiError.notFound('Expense not found');

  res.json({
    success: true,
    message: 'Expense updated',
    data: expense,
  });
});

export const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!expense) throw ApiError.notFound('Expense not found');
  res.json({ success: true, message: 'Expense deleted' });
});

export const upsertBudget = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { month, totalLimit, categoryLimits } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { userId, month },
    { userId, month, totalLimit, categoryLimits },
    { upsert: true, new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: `Budget saved for ${month}`,
    data: budget,
  });
});
