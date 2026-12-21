import { useEffect, useState } from 'react';
import { Plus, Search, Package, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';
import { inventoryApi } from '../api/endpoints';
import { Button, Card, inputClass } from '../components/ui/primitives';
import { InventoryTable } from '../components/inventory/InventoryTable';
import { InventoryFormModal } from '../components/inventory/InventoryFormModal';
import { ConsumeItemModal } from '../components/inventory/ConsumeItemModal';
import { INVENTORY_CATEGORIES, toDateInputValue } from '../utils/format';
import { useToast } from '../hooks/useToast';

const EMPTY_FORM = {
  name: '',
  category: 'Vegetables',
  quantity: 1,
  unit: 'kg',
  minStock: 0.5,
  location: 'Fridge',
  expiryDate: '',
  unitCost: 0,
  avgDailyConsumption: 0,
  notes: '',
};

/**
 * Smart Inventory page — manages household food items, filters,
 * expiry monitoring, and consumption logging.
 */
export function InventoryPage({ currencySymbol = '₹' }) {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total: 0, expiringSoon: 0, expired: 0, lowStock: 0 });
  const [loading, setLoading] = useState(true);

  // Filter & sort state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('expiry');

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Consumption modal state
  const [consumeItem, setConsumeItem] = useState(null);
  const [consumeAmount, setConsumeAmount] = useState('');
  const [consumeNote, setConsumeNote] = useState('');
  const [consuming, setConsuming] = useState(false);

  const { showToast } = useToast();

  const loadInventory = async () => {
    setLoading(true);
    try {
      const res = await inventoryApi.list({
        search,
        category: categoryFilter,
        status: statusFilter,
        sort: sortBy,
      });
      setItems(res.data);
      setSummary(res.summary);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Debounce API fetches slightly while typing in the search box.
  useEffect(() => {
    const timer = setTimeout(loadInventory, 180);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, statusFilter, sortBy]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minStock: item.minStock,
      location: item.location,
      expiryDate: toDateInputValue(item.expiryDate),
      unitCost: item.unitCost || 0,
      avgDailyConsumption: item.avgDailyConsumption || 0,
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        minStock: Number(form.minStock),
        unitCost: Number(form.unitCost || 0),
        avgDailyConsumption: Number(form.avgDailyConsumption || 0),
        expiryDate: form.expiryDate || null,
      };

      const res = editingItem
        ? await inventoryApi.update(editingItem._id, payload)
        : await inventoryApi.create(payload);

      showToast(res.message);
      setModalOpen(false);
      loadInventory();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm(`Remove "${item.name}" from inventory?`)) return;
    try {
      const res = await inventoryApi.remove(item._id);
      showToast(res.message);
      loadInventory();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogConsumption = async (e) => {
    e.preventDefault();
    if (!consumeItem) return;

    setConsuming(true);
    try {
      const res = await inventoryApi.consume(consumeItem._id, {
        amount: Number(consumeAmount),
        note: consumeNote,
      });
      showToast(res.message);
      setConsumeItem(null);
      setConsumeAmount('');
      setConsumeNote('');
      loadInventory();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setConsuming(false);
    }
  };

  const summaryCards = [
    { key: 'all', label: 'Total Items', value: summary.total, icon: Package, tone: 'text-emerald-700 bg-emerald-50' },
    { key: 'expiring', label: 'Expiring Soon', value: summary.expiringSoon, icon: Clock, tone: 'text-amber-700 bg-amber-50' },
    { key: 'expired', label: 'Expired', value: summary.expired, icon: AlertTriangle, tone: 'text-red-700 bg-red-50' },
    { key: 'low', label: 'Low Stock', value: summary.lowStock, icon: CheckCircle2, tone: 'text-sky-700 bg-sky-50' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Smart Inventory
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Monitor household food stock, expiry dates, minimum levels, and consumption rates.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" /> Add Inventory Item
        </Button>
      </div>

      {/* Clickable Summary Filter Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryCards.map(({ key, label, value, icon: Icon, tone }) => {
          const isActive = statusFilter === key;
          const borderStyle = isActive
            ? 'border-emerald-500 bg-white ring-2 ring-emerald-500/20 shadow-sm'
            : 'border-slate-200/80 bg-white hover:border-slate-300';

          return (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${borderStyle}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <span className={`rounded-lg p-1.5 ${tone}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{value}</p>
            </button>
          );
        })}
      </div>

      {/* Search, Category, Status, and Sort Controls */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items..."
              className={`${inputClass} pl-9`}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={inputClass}
          >
            <option value="All">All Categories</option>
            {INVENTORY_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">All Statuses</option>
            <option value="expiring">Expiring / Expired</option>
            <option value="low">Low Stock / Running Out</option>
            <option value="healthy">Healthy Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={inputClass}
          >
            <option value="expiry">Sort by Expiry Date</option>
            <option value="quantity">Sort by Quantity</option>
            <option value="name">Sort by Name</option>
            <option value="updated">Recently Updated</option>
          </select>
        </div>
      </Card>

      <InventoryTable
        items={items}
        loading={loading}
        currencySymbol={currencySymbol}
        onAddFirst={openCreateModal}
        onEdit={openEditModal}
        onDelete={handleDeleteItem}
        onConsume={(item) => {
          setConsumeItem(item);
          setConsumeAmount('');
          setConsumeNote('');
        }}
      />

      <InventoryFormModal
        open={modalOpen}
        editingItem={editingItem}
        form={form}
        saving={saving}
        currencySymbol={currencySymbol}
        onChange={setForm}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveItem}
      />

      <ConsumeItemModal
        item={consumeItem}
        amount={consumeAmount}
        note={consumeNote}
        submitting={consuming}
        onAmountChange={setConsumeAmount}
        onNoteChange={setConsumeNote}
        onClose={() => setConsumeItem(null)}
        onSubmit={handleLogConsumption}
      />
    </div>
  );
}
