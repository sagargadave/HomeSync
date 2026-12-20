import { Reminder } from '../models/Reminder.js';
import { LpgCylinder } from '../models/LpgCylinder.js';
import { Expense } from '../models/Expense.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { advanceRecurringDate, computeLpgForecast } from '../utils/calculations.js';
import { getOrCreateSettings, syncAutomatedReminders } from '../services/reminderSyncService.js';

export const listReminders = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { type = 'all', status = 'pending' } = req.query;

  const filter = { userId };
  if (type && type !== 'all') filter.type = type;
  if (status === 'pending') filter.completed = false;
  if (status === 'completed') filter.completed = true;

  const [reminders, allReminders, cylinders, settings] = await Promise.all([
    Reminder.find(filter).sort({ completed: 1, dueDate: 1 }).lean(),
    Reminder.find({ userId }).lean(),
    LpgCylinder.find({ userId }).sort({ installedDate: -1 }).lean(),
    getOrCreateSettings(userId),
  ]);

  const now = new Date();
  const lpgForecast = computeLpgForecast(cylinders, settings.lpgLeadBookingDays, now);

  const summary = {
    pending: allReminders.filter((r) => !r.completed).length,
    overdue: allReminders.filter((r) => !r.completed && new Date(r.dueDate) < now).length,
    completed: allReminders.filter((r) => r.completed).length,
    highPriority: allReminders.filter((r) => !r.completed && r.priority === 'high').length,
  };

  res.json({
    success: true,
    data: reminders,
    summary,
    lpgForecast,
    lpgHistory: cylinders,
  });
});

export const syncRemindersController = asyncHandler(async (req, res) => {
  const stats = await syncAutomatedReminders(req.user._id);
  res.json({
    success: true,
    message: `Synced reminders (${stats.created} new, ${stats.updated} updated, ${stats.removed} resolved)`,
    data: stats,
  });
});

export const createReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.create({ ...req.body, userId: req.user._id });
  res.status(201).json({
    success: true,
    message: 'Reminder created',
    data: reminder,
  });
});

export const updateReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.user._id });
  if (!reminder) throw ApiError.notFound('Reminder not found');

  const markingDone = req.body.completed === true && !reminder.completed;

  if (markingDone && reminder.recurrence && reminder.recurrence !== 'none') {
    const nextDate = advanceRecurringDate(reminder.dueDate, reminder.recurrence);
    Object.assign(reminder, req.body);
    reminder.completed = false;
    reminder.completedAt = new Date();
    reminder.dueDate = nextDate;
    await reminder.save();

    return res.json({
      success: true,
      message: `Completed! Next ${reminder.recurrence} occurrence scheduled for ${nextDate.toISOString().slice(0, 10)}`,
      data: reminder,
    });
  }

  Object.assign(reminder, req.body);
  if (typeof req.body.completed === 'boolean') {
    reminder.completedAt = req.body.completed ? new Date() : null;
  }
  await reminder.save();

  return res.json({
    success: true,
    message: 'Reminder updated',
    data: reminder,
  });
});

export const deleteReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!reminder) throw ApiError.notFound('Reminder not found');
  res.json({ success: true, message: 'Reminder deleted' });
});

export const logLpgCylinder = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { markPreviousEmpty, logExpense, ...cylinderData } = req.body;

  if (markPreviousEmpty) {
    const active = await LpgCylinder.findOne({ userId, status: 'active' }).sort({
      installedDate: -1,
    });
    if (active) {
      active.status = 'empty';
      active.emptyDate = cylinderData.installedDate;
      await active.save();
    }
  }

  const cylinder = await LpgCylinder.create({
    ...cylinderData,
    userId,
    status: 'active',
  });

  if (logExpense && cylinderData.cost > 0) {
    await Expense.create({
      userId,
      title: `LPG Refill — ${cylinder.label}`,
      amount: cylinderData.cost,
      category: 'Utilities & LPG',
      date: cylinder.installedDate,
      store: cylinder.provider,
      notes: 'Logged automatically from LPG Tracker',
    });
  }

  await syncAutomatedReminders(userId);

  res.status(201).json({
    success: true,
    message: 'LPG cylinder installation logged and booking reminder updated',
    data: cylinder,
  });
});

export const deleteLpgCylinder = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const cylinder = await LpgCylinder.findOneAndDelete({ _id: req.params.id, userId });
  if (!cylinder) throw ApiError.notFound('LPG record not found');
  await syncAutomatedReminders(userId);
  res.json({ success: true, message: 'LPG record removed' });
});
