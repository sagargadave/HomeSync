import { InventoryItem } from '../models/InventoryItem.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { enrichInventoryItem } from '../utils/calculations.js';
import { getOrCreateSettings } from '../services/reminderSyncService.js';

function applyStatusFilter(items, status) {
  if (!status || status === 'all') return items;
  if (status === 'expiring') return items.filter((i) => i.isExpiringSoon || i.isExpired);
  if (status === 'expired') return items.filter((i) => i.isExpired);
  if (status === 'low') return items.filter((i) => i.isLowStock || i.isRunningOutSoon);
  if (status === 'healthy') return items.filter((i) => i.status === 'healthy');
  return items;
}

function sortInventoryItems(items, sortBy) {
  const copy = [...items];

  if (sortBy === 'expiry') {
    // Items with earliest expiry first; items with no expiry date go to the end.
    return copy.sort((a, b) => {
      if (a.daysToExpiry === null && b.daysToExpiry === null) return 0;
      if (a.daysToExpiry === null) return 1;
      if (b.daysToExpiry === null) return -1;
      return a.daysToExpiry - b.daysToExpiry;
    });
  }

  if (sortBy === 'quantity') return copy.sort((a, b) => a.quantity - b.quantity);
  if (sortBy === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}

export const listInventory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { search = '', category = '', status = '', location = '', sort = 'updated' } = req.query;
  const settings = await getOrCreateSettings(userId);

  const filter = { userId };
  if (category && category !== 'All') filter.category = category;
  if (location && location !== 'All') filter.location = location;
  if (search.trim()) {
    filter.name = { $regex: search.trim(), $options: 'i' };
  }

  const rawItems = await InventoryItem.find(filter).sort({ updatedAt: -1 }).lean();

  // Compute health flags once per item so summary counts and filters stay fast and consistent.
  const enrichedItems = rawItems.map((item) =>
    enrichInventoryItem(item, settings.expiryWarningDays)
  );

  const summary = {
    total: enrichedItems.length,
    expiringSoon: enrichedItems.filter((item) => item.isExpiringSoon).length,
    expired: enrichedItems.filter((item) => item.isExpired).length,
    lowStock: enrichedItems.filter((item) => item.isLowStock).length,
  };

  const filtered = applyStatusFilter(enrichedItems, status);
  const sorted = sortInventoryItems(filtered, sort);

  res.json({ success: true, data: sorted, summary });
});

export const getInventoryItem = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await getOrCreateSettings(userId);
  const item = await InventoryItem.findOne({ _id: req.params.id, userId });
  if (!item) throw ApiError.notFound('Inventory item not found');

  res.json({ success: true, data: enrichInventoryItem(item, settings.expiryWarningDays) });
});

export const createInventoryItem = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await getOrCreateSettings(userId);
  const item = await InventoryItem.create({ ...req.body, userId });

  res.status(201).json({
    success: true,
    message: `${item.name} added to inventory`,
    data: enrichInventoryItem(item, settings.expiryWarningDays),
  });
});

export const updateInventoryItem = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await getOrCreateSettings(userId);
  const item = await InventoryItem.findOneAndUpdate(
    { _id: req.params.id, userId },
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );
  if (!item) throw ApiError.notFound('Inventory item not found');

  res.json({
    success: true,
    message: `${item.name} updated`,
    data: enrichInventoryItem(item, settings.expiryWarningDays),
  });
});

export const consumeInventoryItem = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const settings = await getOrCreateSettings(userId);
  const item = await InventoryItem.findOne({ _id: req.params.id, userId });
  if (!item) throw ApiError.notFound('Inventory item not found');

  const { amount, note } = req.body;
  if (amount > item.quantity) {
    throw ApiError.badRequest(
      `Cannot consume ${amount} ${item.unit}; only ${item.quantity} ${item.unit} available`
    );
  }

  item.quantity = Number((item.quantity - amount).toFixed(3));
  item.consumptionHistory.push({
    amount,
    date: new Date(),
    note: note || 'Logged consumption',
  });
  await item.save();

  res.json({
    success: true,
    message: `Logged consumption of ${amount} ${item.unit} for ${item.name}`,
    data: enrichInventoryItem(item, settings.expiryWarningDays),
  });
});

export const deleteInventoryItem = asyncHandler(async (req, res) => {
  const item = await InventoryItem.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!item) throw ApiError.notFound('Inventory item not found');

  res.json({ success: true, message: `${item.name} removed from inventory` });
});
