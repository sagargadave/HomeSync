import { AlertCircle, Plus } from 'lucide-react';
import { Button, Card } from '../ui/primitives';
import { formatCurrency } from '../../utils/format';

/**
 * Displays smart shopping recommendations computed from low-stock,
 * expired, or soon-to-run-out inventory items.
 */
export function ShoppingSuggestions({
  suggestions,
  generating,
  currencySymbol,
  onAddAll,
  onAddOne,
}) {
  if (!suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <Card className="p-5 border-emerald-200 bg-emerald-50/40">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-emerald-700" />
          <h3 className="text-sm font-bold text-emerald-950">
            Recommended Based on Inventory ({suggestions.length})
          </h3>
        </div>
        <Button variant="soft" size="sm" onClick={onAddAll} loading={generating}>
          Add All
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.inventoryItemId}
            className="flex items-center justify-between gap-2 rounded-xl bg-white border border-emerald-100 p-3 shadow-xs"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{suggestion.name}</p>
              <p className="text-xs text-slate-500 truncate">{suggestion.reason}</p>
              <p className="text-xs font-medium text-emerald-700 mt-0.5">
                Suggest: {suggestion.quantity} {suggestion.unit}
                {suggestion.estimatedCost > 0 &&
                  ` (~${formatCurrency(suggestion.estimatedCost, currencySymbol)})`}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onAddOne(suggestion)}
              title="Add to list"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}
