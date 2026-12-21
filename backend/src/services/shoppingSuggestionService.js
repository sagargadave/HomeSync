import { InventoryItem } from '../models/InventoryItem.js';
import { ShoppingItem } from '../models/ShoppingItem.js';
import { enrichInventoryItem } from '../utils/calculations.js';
import { getOrCreateSettings } from './reminderSyncService.js';

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

/**
 * Inspects current inventory and returns items that should be bought soon
 * (low stock, expired, or predicted to run out within 5 days), skipping any
 * item already sitting on the pending shopping list.
 */
export async function buildShoppingSuggestions(userId) {
  const settings = await getOrCreateSettings(userId);

  const [inventoryItems, pendingShopping] = await Promise.all([
    InventoryItem.find({ userId }).lean(),
    ShoppingItem.find({ userId, purchased: false }).lean(),
  ]);

  const pendingNames = new Set(pendingShopping.map((item) => item.name.toLowerCase()));
  const suggestions = [];

  for (const rawItem of inventoryItems) {
    const item = enrichInventoryItem(rawItem, settings.expiryWarningDays);

    // Skip if already pending on the shopping list.
    if (pendingNames.has(item.name.toLowerCase())) {
      continue;
    }

    const needsRestock = item.isLowStock || item.isRunningOutSoon || item.isExpired;
    if (!needsRestock) {
      continue;
    }

    // Suggest topping back up to 2x minimum stock (at least 1 unit).
    const restockTarget = item.minStock > 0 ? item.minStock * 2 - item.quantity : 1;
    const quantity = Number(Math.max(1, restockTarget).toFixed(2));
    const estimatedCost = Number(((item.unitCost || 0) * quantity).toFixed(2));

    let reason = `Low stock (${item.quantity}/${item.minStock} ${item.unit})`;
    let source = 'auto-low-stock';
    let priority = 'high';

    if (item.isExpired) {
      reason = 'Expired item needs replacement';
      source = 'auto-expiring';
    } else if (!item.isLowStock && item.isRunningOutSoon) {
      reason = `Estimated to run out in ~${item.estimatedDaysToRunOut} day(s)`;
      source = 'auto-runout';
      priority = item.estimatedDaysToRunOut <= 2 ? 'high' : 'medium';
    }

    suggestions.push({
      inventoryItemId: item._id,
      name: item.name,
      category: item.category,
      quantity,
      unit: item.unit,
      estimatedCost,
      priority,
      source,
      reason,
      estimatedDaysToRunOut: item.estimatedDaysToRunOut,
    });
  }

  suggestions.sort((a, b) => (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2));
  return suggestions;
}
