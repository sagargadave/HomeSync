import { Pencil, Trash2, Wallet, Plus } from 'lucide-react';
import { Badge, Button, Card, EmptyState, inputClass } from '../ui/primitives';
import { EXPENSE_CATEGORIES, formatCurrency, formatDate } from '../../utils/format';

/**
 * Displays the filterable list of recorded expense transactions.
 */
export function ExpenseTable({
  expenses,
  categoryFilter,
  currencySymbol,
  onCategoryChange,
  onAddFirst,
  onEdit,
  onDelete,
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-900">Transactions</h3>
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={`${inputClass} sm:w-52`}
        >
          <option value="All">All Categories</option>
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No transactions recorded"
          description="Record your grocery, utility, or maintenance purchases to analyze household spending."
          action={
            <Button onClick={onAddFirst}>
              <Plus className="w-4 h-4" /> Record Expense
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3">Purchase</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Method</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((expense) => {
                const subtitle = [expense.store, expense.notes].filter(Boolean).join(' · ');

                return (
                  <tr key={expense._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{expense.title}</p>
                      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone="slate">{expense.category}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{formatDate(expense.date)}</td>
                    <td className="px-4 py-3.5 text-slate-600">{expense.paymentMethod}</td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {formatCurrency(expense.amount, currencySymbol)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(expense)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                          title="Edit expense"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(expense)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          title="Delete expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
