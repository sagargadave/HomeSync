export function formatCurrency(amount, symbol = '₹') {
  const num = Number(amount || 0);
  return `${symbol}${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function toDateInputValue(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey) {
  if (!monthKey) return '';
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function relativeDueLabel(dateInput) {
  if (!dateInput) return '';
  const now = new Date();
  const target = new Date(dateInput);
  const startToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const startTarget = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  const diff = Math.round((startTarget - startToday) / 86400000);

  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff} days`;
}

export const INVENTORY_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Grains & Staples',
  'Spices & Oils',
  'Proteins',
  'Beverages',
  'Snacks',
  'Household',
  'Other',
];

export const INVENTORY_UNITS = ['g', 'kg', 'ml', 'L', 'pcs', 'pack', 'dozen', 'bottle'];

export const STORAGE_LOCATIONS = ['Pantry', 'Fridge', 'Freezer', 'Utility', 'Kitchen Counter'];

export const EXPENSE_CATEGORIES = [
  'Groceries',
  'Dairy & Fresh',
  'Utilities & LPG',
  'Cleaning & Home',
  'Personal Care',
  'Dining Out',
  'Maintenance',
  'Other',
];

export const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'Net Banking', 'Other'];

export const CHART_COLORS = [
  '#059669',
  '#0ea5e9',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#64748b',
];
