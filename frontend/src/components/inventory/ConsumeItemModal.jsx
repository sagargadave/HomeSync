import { Button, Field, Modal, inputClass } from '../ui/primitives';

/**
 * Small modal for logging daily usage of an inventory item.
 * Subtracting stock also feeds the consumptionHistory forecast.
 */
export function ConsumeItemModal({
  item,
  amount,
  note,
  submitting,
  onAmountChange,
  onNoteChange,
  onClose,
  onSubmit,
}) {
  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={`Log Consumption — ${item?.name || ''}`}
      subtitle={
        item
          ? `Available: ${item.quantity} ${item.unit}. Logging usage improves run-out estimates.`
          : ''
      }
      size="sm"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label={`Amount used (${item?.unit || ''})`} required>
          <input
            required
            type="number"
            step="any"
            min="0.01"
            max={item?.quantity}
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            placeholder="e.g., 100"
            className={inputClass}
          />
        </Field>

        <Field label="Note (optional)">
          <input
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="e.g., Dinner curry"
            className={inputClass}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Log Usage
          </Button>
        </div>
      </form>
    </Modal>
  );
}
