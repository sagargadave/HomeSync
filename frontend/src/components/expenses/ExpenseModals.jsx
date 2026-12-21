import { Button, Field, Modal, inputClass } from '../ui/primitives';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, formatMonthLabel } from '../../utils/format';

/**
 * Modal for creating or editing a household expense.
 */
export function ExpenseFormModal({
  open,
  editing,
  form,
  saving,
  currencySymbol,
  onChange,
  onClose,
  onSubmit,
}) {
  const updateField = (field, value) => onChange({ ...form, [field]: value });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Expense' : 'Record Household Expense'}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Title" required>
          <input
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="e.g., Weekly Vegetables"
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={`Amount (${currencySymbol})`} required>
            <input
              required
              type="number"
              step="any"
              min="0.01"
              value={form.amount}
              onChange={(e) => updateField('amount', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Category" required>
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={inputClass}
            >
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Date" required>
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Payment Method">
            <select
              value={form.paymentMethod}
              onChange={(e) => updateField('paymentMethod', e.target.value)}
              className={inputClass}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Store / Vendor">
          <input
            value={form.store}
            onChange={(e) => updateField('store', e.target.value)}
            placeholder="e.g., D-Mart, Local Market"
            className={inputClass}
          />
        </Field>

        <Field label="Notes">
          <input
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="Optional note"
            className={inputClass}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? 'Update' : 'Save Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modal for configuring the overall monthly budget and optional category limits.
 */
export function BudgetModal({
  open,
  month,
  totalLimit,
  categoryLimits,
  saving,
  currencySymbol,
  onTotalChange,
  onCategoryChange,
  onClose,
  onSubmit,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Set Budget — ${formatMonthLabel(month)}`}
      subtitle="Configure an overall monthly cap and optional per-category limits."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label={`Total Monthly Budget (${currencySymbol})`} required>
          <input
            required
            type="number"
            min="0"
            value={totalLimit}
            onChange={(e) => onTotalChange(e.target.value)}
            className={inputClass}
          />
        </Field>

        <div className="border-t border-slate-100 pt-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Category Limits (Optional)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXPENSE_CATEGORIES.map((category) => (
              <Field key={category} label={category}>
                <input
                  type="number"
                  min="0"
                  placeholder="No limit"
                  value={categoryLimits[category] ?? ''}
                  onChange={(e) =>
                    onCategoryChange({ ...categoryLimits, [category]: e.target.value })
                  }
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save Budget
          </Button>
        </div>
      </form>
    </Modal>
  );
}
