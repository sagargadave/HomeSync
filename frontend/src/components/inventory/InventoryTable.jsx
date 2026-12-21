import { Pencil, Trash2, MinusCircle, Package, Plus } from 'lucide-react';
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '../ui/primitives';
import { formatCurrency, formatDate } from '../../utils/format';

/**
 * Returns the visual status badge for an enriched inventory item.
 */
function renderStatusBadge(item) {
  if (item.isExpired) return <Badge tone="red">Expired</Badge>;
  if (item.isExpiringSoon) return <Badge tone="amber">Expiring Soon</Badge>;
  if (item.isLowStock) return <Badge tone="red">Low Stock</Badge>;
  if (item.isRunningOutSoon) return <Badge tone="sky">Running Out</Badge>;
  return <Badge tone="emerald">Healthy</Badge>;
}

/**
 * Renders the expiry countdown text with clear color coding.
 */
function renderExpiryCell(item) {
  if (!item.expiryDate) {
    return <span className="text-slate-400">—</span>;
  }

  let countdownText = `${item.daysToExpiry} day(s) left`;
  let textColor = 'text-slate-500';

  if (item.isExpired) {
    countdownText = `Expired ${Math.abs(item.daysToExpiry)}d ago`;
    textColor = 'text-red-600';
  } else if (item.daysToExpiry === 0) {
    countdownText = 'Expires today';
    textColor = 'text-amber-600';
  } else if (item.isExpiringSoon) {
    textColor = 'text-amber-600';
  }

  return (
    <div>
      <p className="text-slate-700">{formatDate(item.expiryDate)}</p>
      <p className={`text-xs font-medium ${textColor}`}>{countdownText}</p>
    </div>
  );
}

/**
 * Displays the searchable inventory table with Edit, Delete, and Log Usage actions.
 */
export function InventoryTable({
  items,
  loading,
  currencySymbol,
  onAddFirst,
  onEdit,
  onDelete,
  onConsume,
}) {
  if (loading) {
    return (
      <Card className="overflow-hidden">
        <LoadingSpinner label="Loading inventory..." />
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="overflow-hidden">
        <EmptyState
          icon={Package}
          title="No inventory items found"
          description="Add your first grocery or household item to track quantities, expiry dates, and consumption."
          action={
            <Button onClick={onAddFirst}>
              <Plus className="w-4 h-4" /> Add Item
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3">Item</th>
              <th className="text-left px-4 py-3">Stock</th>
              <th className="text-left px-4 py-3">Expiry</th>
              <th className="text-left px-4 py-3">Run-out Est.</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-right px-5 py-3">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.category} · {item.location}
                    {item.unitCost > 0 &&
                      ` · ${formatCurrency(item.unitCost, currencySymbol)}/${item.unit}`}
                  </p>
                </td>

                <td className="px-4 py-3.5 tabular-nums">
                  <p className="font-semibold text-slate-800">
                    {item.quantity} {item.unit}
                  </p>
                  <p className="text-xs text-slate-500">
                    Min: {item.minStock} {item.unit}
                  </p>
                </td>

                <td className="px-4 py-3.5">{renderExpiryCell(item)}</td>

                <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                  {item.estimatedDaysToRunOut !== null ? (
                    <div>
                      <p className="font-medium">~{item.estimatedDaysToRunOut} days</p>
                      <p className="text-xs text-slate-400">
                        {item.avgDailyConsumption} {item.unit}/day
                      </p>
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs">Log usage</span>
                  )}
                </td>

                <td className="px-4 py-3.5">{renderStatusBadge(item)}</td>

                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onConsume(item)}
                      title="Log consumption"
                    >
                      <MinusCircle className="w-4 h-4 text-emerald-600" />
                      <span className="hidden xl:inline">Use</span>
                    </Button>
                    <button
                      onClick={() => onEdit(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      title="Edit item"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
