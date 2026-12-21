import { useEffect, useState } from 'react';
import { Plus, Sparkles, Check, Trash2, ShoppingCart, PackagePlus } from 'lucide-react';
import { shoppingApi } from '../api/endpoints';
import { Badge, Button, Card, EmptyState, LoadingSpinner, StatCard } from '../components/ui/primitives';
import { ShoppingSuggestions } from '../components/shopping/ShoppingSuggestions';
import { AddShoppingItemModal, CompletePurchaseModal } from '../components/shopping/ShoppingModals';
import { formatCurrency } from '../utils/format';
import { useToast } from '../hooks/useToast';

const PRIORITY_TONE = {
  high: 'red',
  medium: 'amber',
  low: 'slate',
};

const EMPTY_FORM = {
  name: '',
  category: 'Vegetables',
  quantity: 1,
  unit: 'kg',
  estimatedCost: 0,
  priority: 'medium',
  reason: '',
};

/**
 * Smart Shopping Assistant page — manages pending/purchased items,
 * shows inventory-based suggestions, and syncs completed purchases.
 */
export function ShoppingPage({ currencySymbol = '₹' }) {
  const [items, setItems] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [summary, setSummary] = useState({
    totalCount: 0,
    pendingCount: 0,
    purchasedCount: 0,
    pendingEstimatedCost: 0,
    purchasedEstimatedCost: 0,
    totalEstimatedCost: 0,
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [addModal, setAddModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [purchaseTarget, setPurchaseTarget] = useState(null);
  const [addToInventory, setAddToInventory] = useState(true);
  const [logExpense, setLogExpense] = useState(true);
  const [actualCost, setActualCost] = useState('');
  const [completing, setCompleting] = useState(false);

  const { showToast } = useToast();

  const loadShoppingData = async () => {
    setLoading(true);
    try {
      const [listRes, suggestionsRes] = await Promise.all([
        shoppingApi.list(statusFilter),
        shoppingApi.suggestions(),
      ]);
      setItems(listRes.data);
      setSummary(listRes.summary);
      setSuggestions(suggestionsRes.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShoppingData();
  }, [statusFilter]);

  const handleAutoGenerate = async () => {
    setGenerating(true);
    try {
      const res = await shoppingApi.autoGenerate();
      showToast(res.message);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleAddSuggestion = async (suggestion) => {
    try {
      const res = await shoppingApi.create({
        name: suggestion.name,
        category: suggestion.category,
        quantity: suggestion.quantity,
        unit: suggestion.unit,
        estimatedCost: suggestion.estimatedCost,
        priority: suggestion.priority,
        reason: suggestion.reason,
        inventoryItemId: suggestion.inventoryItemId,
      });
      showToast(res.message);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await shoppingApi.create({
        ...form,
        quantity: Number(form.quantity),
        estimatedCost: Number(form.estimatedCost || 0),
      });
      showToast(res.message);
      setForm(EMPTY_FORM);
      setAddModal(false);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleItem = async (item) => {
    // Opening the confirmation modal lets users restock inventory + log expense.
    if (!item.purchased) {
      setPurchaseTarget(item);
      setActualCost(item.estimatedCost || '');
      setAddToInventory(true);
      setLogExpense((item.estimatedCost || 0) > 0);
      return;
    }

    try {
      await shoppingApi.update(item._id, { purchased: false });
      showToast(`${item.name} moved back to pending`);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmPurchase = async (e) => {
    e.preventDefault();
    if (!purchaseTarget) return;

    setCompleting(true);
    try {
      const res = await shoppingApi.update(purchaseTarget._id, {
        purchased: true,
        addToInventory,
        logExpense,
        actualCost: Number(actualCost || 0),
      });
      showToast(res.message);
      setPurchaseTarget(null);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCompleting(false);
    }
  };

  const handleDeleteItem = async (item) => {
    try {
      await shoppingApi.remove(item._id);
      showToast(`${item.name} removed`);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleClearPurchased = async () => {
    if (!window.confirm('Clear all purchased items from the shopping list?')) return;
    try {
      const res = await shoppingApi.clearPurchased();
      showToast(res.message);
      loadShoppingData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Smart Shopping Assistant
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Automatically spot low-stock items, estimate shopping costs, and restock inventory in one tap.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" onClick={handleAutoGenerate} loading={generating}>
            <Sparkles className="w-4 h-4" /> Auto-Generate List
          </Button>
          <Button onClick={() => setAddModal(true)}>
            <Plus className="w-4 h-4" /> Add Item
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Pending Items"
          value={summary.pendingCount}
          subtext={`Est. ${formatCurrency(summary.pendingEstimatedCost, currencySymbol)}`}
          icon={ShoppingCart}
          tone="amber"
        />
        <StatCard
          label="Purchased"
          value={summary.purchasedCount}
          subtext={`Est. ${formatCurrency(summary.purchasedEstimatedCost, currencySymbol)}`}
          icon={Check}
          tone="emerald"
        />
        <StatCard
          label="Total List Estimate"
          value={formatCurrency(summary.totalEstimatedCost, currencySymbol)}
          subtext={`${summary.totalCount} item(s) total`}
          icon={PackagePlus}
          tone="sky"
        />
      </div>

      <ShoppingSuggestions
        suggestions={suggestions}
        generating={generating}
        currencySymbol={currencySymbol}
        onAddAll={handleAutoGenerate}
        onAddOne={handleAddSuggestion}
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {['all', 'pending', 'purchased'].map((tab) => {
              const tabClass =
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800';
              return (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${tabClass}`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          {summary.purchasedCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleClearPurchased}>
              <Trash2 className="w-3.5 h-3.5" /> Clear Purchased
            </Button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading shopping list..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your shopping list is clear"
            description="Auto-generate suggestions from low-stock items or add items manually."
            action={
              <Button onClick={handleAutoGenerate}>
                <Sparkles className="w-4 h-4" /> Auto-Generate
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const checkboxStyle = item.purchased
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-slate-300 bg-white hover:border-emerald-500';

              return (
                <li
                  key={item._id}
                  className={`flex items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                    item.purchased ? 'bg-slate-50/60' : 'hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => handleToggleItem(item)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${checkboxStyle}`}
                      aria-label={item.purchased ? 'Mark pending' : 'Mark purchased'}
                    >
                      {item.purchased && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            item.purchased ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {item.name}
                        </p>
                        <span className="text-xs font-medium text-slate-500">
                          {item.quantity} {item.unit}
                        </span>
                        {!item.purchased && (
                          <Badge tone={PRIORITY_TONE[item.priority] || 'slate'}>
                            {item.priority}
                          </Badge>
                        )}
                        {item.source !== 'manual' && <Badge tone="emerald">Smart pick</Badge>}
                      </div>
                      {item.reason && <p className="text-xs text-slate-500 mt-0.5">{item.reason}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        item.purchased ? 'text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {item.estimatedCost > 0
                        ? formatCurrency(item.estimatedCost, currencySymbol)
                        : '—'}
                    </span>
                    <button
                      onClick={() => handleDeleteItem(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <AddShoppingItemModal
        open={addModal}
        form={form}
        saving={saving}
        currencySymbol={currencySymbol}
        onChange={setForm}
        onClose={() => setAddModal(false)}
        onSubmit={handleCreateItem}
      />

      <CompletePurchaseModal
        target={purchaseTarget}
        actualCost={actualCost}
        addToInventory={addToInventory}
        logExpense={logExpense}
        submitting={completing}
        currencySymbol={currencySymbol}
        onActualCostChange={setActualCost}
        onAddToInventoryChange={setAddToInventory}
        onLogExpenseChange={setLogExpense}
        onClose={() => setPurchaseTarget(null)}
        onSubmit={handleConfirmPurchase}
      />
    </div>
  );
}
