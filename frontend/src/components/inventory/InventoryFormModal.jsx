import { Button, Field, Modal, inputClass } from '../ui/primitives';
import { INVENTORY_CATEGORIES, INVENTORY_UNITS, STORAGE_LOCATIONS } from '../../utils/format';

/**
 * Modal form used for both adding a new inventory item and editing an existing one.
 */
export function InventoryFormModal({
  open,
  editingItem,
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
      title={editingItem ? `Edit ${editingItem.name}` : 'Add Inventory Item'}
      subtitle="Track stock levels, expiry date, and daily usage estimates."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Item Name" required>
            <input
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g., Tomatoes"
              className={inputClass}
            />
          </Field>

          <Field label="Category" required>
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
              min="0"
              value={form.quantity}
              onChange={(e) => updateField('quantity', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Unit" required>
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

          <Field label="Minimum Stock Level" required>
            <input
              required
              type="number"
              step="any"
              min="0"
              value={form.minStock}
              onChange={(e) => updateField('minStock', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Storage Location">
            <select
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className={inputClass}
            >
              {STORAGE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Expiry Date">
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) => updateField('expiryDate', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label={`Est. Cost per ${form.unit} (${currencySymbol})`}>
            <input
              type="number"
              step="any"
              min="0"
              value={form.unitCost}
              onChange={(e) => updateField('unitCost', e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label={`Avg. Daily Usage (${form.unit}/day)`}>
            <input
              type="number"
              step="any"
              min="0"
              value={form.avgDailyConsumption}
              onChange={(e) => updateField('avgDailyConsumption', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Notes">
          <input
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="Optional storage or usage note"
            className={inputClass}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editingItem ? 'Save Changes' : 'Add Item'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
