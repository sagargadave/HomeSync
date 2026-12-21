import { Button, Field, Modal, inputClass } from '../ui/primitives';
import { INVENTORY_CATEGORIES, INVENTORY_UNITS } from '../../utils/format';

/**
 * Modal to manually add a new item to the shopping list.
 */
export function AddShoppingItemModal({
  open,
  form,
  saving,
  currencySymbol,
  onChange,
  onClose,
  onSubmit,
}) {
  const updateField = (field, value) => onChange({ ...form, [field]: value });

  return (
    <Modal open={open} onClose={onClose} title="Add Shopping Item">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Item Name" required>
            <input
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g., Apples"
              className={inputClass}
            />
          </Field>

          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={inputClass}
            >
              {INVENTORY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Quantity" required>
            <input
              required
              type="number"
              step="any"
              min="0.01"
              value={form.quantity}
              onChange={(e) => updateField('quantity', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Unit">
            <select
              value={form.unit}
              onChange={(e) => updateField('unit', e.target.value)}
              className={inputClass}
            >
              {INVENTORY_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </Field>

          <Field label={`Estimated Cost (${currencySymbol})`}>
            <input
              type="number"
              step="any"
              min="0"
              value={form.estimatedCost}
              onChange={(e) => updateField('estimatedCost', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Priority">
            <select
              value={form.priority}
              onChange={(e) => updateField('priority', e.target.value)}
              className={inputClass}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </Field>
        </div>

        <Field label="Note / Reason">
          <input
            value={form.reason}
            onChange={(e) => updateField('reason', e.target.value)}
            placeholder="Optional note"
            className={inputClass}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Add to List
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Confirmation modal shown when checking off a shopping item.
 * Lets the user automatically restock inventory and log the expense.
 */
export function CompletePurchaseModal({
  target,
  actualCost,
  addToInventory,
  logExpense,
  submitting,
  currencySymbol,
  onActualCostChange,
  onAddToInventoryChange,
  onLogExpenseChange,
  onClose,
  onSubmit,
}) {
  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      title={`Complete Purchase — ${target?.name || ''}`}
      subtitle="Sync this purchase directly with your Inventory and Expense Tracker."
      size="sm"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label={`Actual Cost (${currencySymbol})`}>
          <input
            type="number"
            step="any"
            min="0"
            value={actualCost}
            onChange={(e) => onActualCostChange(e.target.value)}
            className={inputClass}
          />
        </Field>

        <label className="flex items-start gap-2.5 cursor-pointer rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={addToInventory}
            onChange={(e) => onAddToInventoryChange(e.target.checked)}
            className="mt-0.5 rounded accent-emerald-600"
          />
          <span className="text-sm text-slate-700">
            <strong className="block text-slate-900">Restock Inventory</strong>
            Adds {target?.quantity} {target?.unit} to your pantry stock.
          </span>
        </label>

        <label className="flex items-start gap-2.5 cursor-pointer rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={logExpense}
            onChange={(e) => onLogExpenseChange(e.target.checked)}
            className="mt-0.5 rounded accent-emerald-600"
          />
          <span className="text-sm text-slate-700">
            <strong className="block text-slate-900">Log Household Expense</strong>
            Records the purchase amount in this month&apos;s expense tracker.
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Mark Purchased
          </Button>
        </div>
      </form>
    </Modal>
  );
}
