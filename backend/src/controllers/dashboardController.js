import { InventoryItem } from '../models/InventoryItem.js';
import { ShoppingItem } from '../models/ShoppingItem.js';
import { Reminder } from '../models/Reminder.js';
import { LpgCylinder } from '../models/LpgCylinder.js';
import { Expense } from '../models/Expense.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { computeLpgForecast, currentMonthKey, enrichInventoryItem } from '../utils/calculations.js';
import { getExpenseAnalytics } from '../services/analyticsService.js';
import { getOrCreateSettings } from '../services/reminderSyncService.js';
import { env } from '../config/env.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const settings = await getOrCreateSettings(userId);

  const [inventoryRaw, shoppingPending, upcomingReminders, recentExpenses, cylinders, analytics] =
    await Promise.all([
      InventoryItem.find({ userId }).lean(),
      ShoppingItem.find({ userId, purchased: false }).lean(),
      Reminder.find({ userId, completed: false }).sort({ dueDate: 1 }).limit(6).lean(),
      Expense.find({ userId }).sort({ date: -1, createdAt: -1 }).limit(5).lean(),
      LpgCylinder.find({ userId }).sort({ installedDate: -1 }).lean(),
      getExpenseAnalytics(userId, currentMonthKey(now)),
    ]);

  const inventory = inventoryRaw.map((item) =>
    enrichInventoryItem(item, settings.expiryWarningDays, now)
  );

  const expiringItems = inventory
    .filter((i) => i.isExpiringSoon || i.isExpired)
    .sort((a, b) => (a.daysToExpiry ?? 999) - (b.daysToExpiry ?? 999));

  const lowStockItems = inventory.filter((i) => i.isLowStock || i.isRunningOutSoon);
  const lpgForecast = computeLpgForecast(cylinders, settings.lpgLeadBookingDays, now);
  const overdueRemindersCount = await Reminder.countDocuments({
    userId,
    completed: false,
    dueDate: { $lt: now },
  });
  const totalPendingReminders = await Reminder.countDocuments({ userId, completed: false });

  res.json({
    success: true,
    data: {
      settings,
      geminiConfigured: Boolean(
        env.geminiApiKey && env.geminiApiKey !== 'your_gemini_api_key_here'
      ),
      kpis: {
        totalInventory: inventory.length,
        expiringSoonCount: expiringItems.length,
        lowStockCount: lowStockItems.length,
        monthlySpend: analytics.totalSpent,
        monthlyBudget: analytics.totalLimit,
        budgetUtilization: analytics.budgetUtilization,
        pendingShoppingCount: shoppingPending.length,
        pendingShoppingEstimate: Number(
          shoppingPending.reduce((s, i) => s + Number(i.estimatedCost || 0), 0).toFixed(2)
        ),
        pendingRemindersCount: totalPendingReminders,
        overdueRemindersCount,
      },
      expiringItems: expiringItems.slice(0, 5),
      lowStockItems: lowStockItems.slice(0, 5),
      upcomingReminders,
      recentExpenses,
      expenseAnalytics: analytics,
      lpgForecast,
    },
  });
});
