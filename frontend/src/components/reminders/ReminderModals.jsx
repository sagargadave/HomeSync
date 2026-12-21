import { Button, Field, Modal, inputClass } from '../ui/primitives';

/**
 * Modal for creating a custom or recurring household reminder.
 */
export function ReminderModal({ open, form, saving, onChange, onClose, onSubmit }) {
  const updateField = (field, value) => onChange({ ...form, [field]: value });

  return (
    <Modal open={open} onClose={onClose} title="Create Reminder">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Title" required>
          <input
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="e.g., Service Chimney Filter"
            className={inputClass}
          />
        </Field>

        <Field label="Description">
          <input
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Optional details"
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Type">
            <select
              value={form.type}
              onChange={(e) => updateField('type', e.target.value)}
              className={inputClass}
            >
              <option value="custom">Custom</option>
              <option value="maintenance">Maintenance</option>
              <option value="restock">Restock</option>
              <option value="expiry">Food Expiry</option>
              <option value="lpg">LPG Booking</option>
            </select>
          </Field>

          <Field label="Due Date" required>
            <input
              required
              type="date"
              value={form.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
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

          <Field label="Recurrence">
            <select
              value={form.recurrence}
              onChange={(e) => updateField('recurrence', e.target.value)}
              className={inputClass}
            >
              <option value="none">One-time</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
          </Field>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Create Reminder
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modal for logging a new LPG cylinder installation/refill.
 */
export function LpgRefillModal({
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
    <Modal
      open={open}
      onClose={onClose}
      title="Log LPG Cylinder Refill"
      subtitle="Marks your previous cylinder empty and recalculates average consumption lifespan."
      size="sm"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Cylinder Label" required>
          <input
            required
            value={form.label}
            onChange={(e) => updateField('label', e.target.value)}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Installed Date" required>
            <input
              required
              type="date"
              value={form.installedDate}
              onChange={(e) => updateField('installedDate', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label={`Refill Cost (${currencySymbol})`}>
            <input
              type="number"
              min="0"
              value={form.cost}
              onChange={(e) => updateField('cost', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Weight (kg)">
            <input
              type="number"
              step="0.1"
              min="1"
              value={form.weightKg}
              onChange={(e) => updateField('weightKg', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Provider">
            <input
              value={form.provider}
              onChange={(e) => updateField('provider', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.markPreviousEmpty}
            onChange={(e) => updateField('markPreviousEmpty', e.target.checked)}
            className="rounded accent-emerald-600"
          />
          Mark previous active cylinder as empty on this date
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.logExpense}
            onChange={(e) => updateField('logExpense', e.target.checked)}
            className="rounded accent-emerald-600"
          />
          Automatically log refill cost in Expense Tracker
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Log Cylinder
          </Button>
        </div>
      </form>
    </Modal>
  );
}
