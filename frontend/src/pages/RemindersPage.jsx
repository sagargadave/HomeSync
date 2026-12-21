import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Bell, Flame, Check, AlertTriangle } from 'lucide-react';
import { remindersApi } from '../api/endpoints';
import { Button, StatCard } from '../components/ui/primitives';
import { ReminderList } from '../components/reminders/ReminderList';
import { LpgTrackerCard } from '../components/reminders/LpgTrackerCard';
import { LpgRefillModal, ReminderModal } from '../components/reminders/ReminderModals';
import { useToast } from '../hooks/useToast';

const createEmptyReminder = () => ({
  title: '',
  description: '',
  type: 'custom',
  dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  priority: 'medium',
  recurrence: 'none',
});

const createEmptyLpg = () => ({
  label: 'Kitchen 14.2kg Cylinder',
  weightKg: 14.2,
  installedDate: new Date().toISOString().slice(0, 10),
  cost: 905,
  provider: 'Indane Gas',
  notes: '',
  markPreviousEmpty: true,
  logExpense: true,
});

/**
 * Reminders & LPG Tracker page — coordinates automated alerts,
 * recurring maintenance reminders, and cylinder refill forecasting.
 */
export function RemindersPage({ currencySymbol = '₹' }) {
  const [reminders, setReminders] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, overdue: 0, completed: 0, highPriority: 0 });
  const [lpgForecast, setLpgForecast] = useState(null);
  const [lpgHistory, setLpgHistory] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [reminderModal, setReminderModal] = useState(false);
  const [form, setForm] = useState(createEmptyReminder);
  const [saving, setSaving] = useState(false);

  const [lpgModal, setLpgModal] = useState(false);
  const [lpgForm, setLpgForm] = useState(createEmptyLpg);
  const [savingLpg, setSavingLpg] = useState(false);

  const { showToast } = useToast();

  const loadRemindersData = async () => {
    setLoading(true);
    try {
      const res = await remindersApi.list({ type: typeFilter, status: statusFilter });
      setReminders(res.data);
      setSummary(res.summary);
      setLpgForecast(res.lpgForecast);
      setLpgHistory(res.lpgHistory || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRemindersData();
  }, [typeFilter, statusFilter]);

  const handleSyncAlerts = async () => {
    setSyncing(true);
    try {
      const res = await remindersApi.sync();
      showToast(res.message);
      loadRemindersData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleCreateReminder = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await remindersApi.create(form);
      showToast(res.message);
      setForm(createEmptyReminder());
      setReminderModal(false);
      loadRemindersData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleComplete = async (reminder) => {
    try {
      const res = await remindersApi.update(reminder._id, { completed: !reminder.completed });
      showToast(res.message);
      loadRemindersData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteReminder = async (reminder) => {
    try {
      await remindersApi.remove(reminder._id);
      showToast('Reminder deleted');
      loadRemindersData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogLpg = async (e) => {
    e.preventDefault();
    setSavingLpg(true);
    try {
      const res = await remindersApi.logLpg({
        ...lpgForm,
        weightKg: Number(lpgForm.weightKg),
        cost: Number(lpgForm.cost || 0),
      });
      showToast(res.message);
      setLpgModal(false);
      loadRemindersData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingLpg(false);
    }
  };

  const handleDeleteLpg = async (cylinder) => {
    if (!window.confirm(`Delete LPG record "${cylinder.label}"?`)) return;
    try {
      await remindersApi.removeLpg(cylinder._id);
      showToast('LPG record deleted');
      loadRemindersData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Smart Reminders & LPG Tracker
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Automated expiry, restock, recurring maintenance, and consumption-based LPG booking reminders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleSyncAlerts} loading={syncing}>
            <RefreshCw className="w-4 h-4" /> Sync Smart Alerts
          </Button>
          <Button onClick={() => setReminderModal(true)}>
            <Plus className="w-4 h-4" /> Add Reminder
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Pending" value={summary.pending} icon={Bell} tone="emerald" />
        <StatCard
          label="Overdue"
          value={summary.overdue}
          icon={AlertTriangle}
          tone={summary.overdue > 0 ? 'red' : 'emerald'}
        />
        <StatCard label="High Priority" value={summary.highPriority} icon={Flame} tone="amber" />
        <StatCard label="Completed" value={summary.completed} icon={Check} tone="sky" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <ReminderList
          reminders={reminders}
          loading={loading}
          statusFilter={statusFilter}
          typeFilter={typeFilter}
          onStatusChange={setStatusFilter}
          onTypeChange={setTypeFilter}
          onAddFirst={() => setReminderModal(true)}
          onToggleComplete={handleToggleComplete}
          onDelete={handleDeleteReminder}
        />

        <LpgTrackerCard
          forecast={lpgForecast}
          history={lpgHistory}
          currencySymbol={currencySymbol}
          onLogRefill={() => setLpgModal(true)}
          onDeleteRecord={handleDeleteLpg}
        />
      </div>

      <ReminderModal
        open={reminderModal}
        form={form}
        saving={saving}
        onChange={setForm}
        onClose={() => setReminderModal(false)}
        onSubmit={handleCreateReminder}
      />

      <LpgRefillModal
        open={lpgModal}
        form={lpgForm}
        saving={savingLpg}
        currencySymbol={currencySymbol}
        onChange={setLpgForm}
        onClose={() => setLpgModal(false)}
        onSubmit={handleLogLpg}
      />
    </div>
  );
}
