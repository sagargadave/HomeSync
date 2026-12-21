import { useEffect, useState } from 'react';
import {
  Package,
  AlertTriangle,
  Wallet,
  ShoppingCart,
  Bell,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { dashboardApi } from '../api/endpoints';
import { Badge, Button, Card, LoadingSpinner, StatCard } from '../components/ui/primitives';
import { SpendingTrendCard } from '../components/dashboard/SpendingTrendCard';
import { LpgStatusWidget } from '../components/dashboard/LpgStatusWidget';
import { formatCurrency, relativeDueLabel } from '../utils/format';
import { useToast } from '../hooks/useToast';

/**
 * Household Overview page — aggregates KPIs, spending trends, LPG forecast,
 * expiring/low-stock alerts, and upcoming reminders from one API call.
 */
export function DashboardPage({ onNavigate, onDataLoaded, currencySymbol = '₹' }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const loadSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardApi.getSummary();
      setData(res.data);
      onDataLoaded?.(res.data);
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading household overview..." />;
  }

  if (error || !data) {
    return (
      <Card className="p-8 text-center">
        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-900">Could not load dashboard</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          {error || 'Check that MongoDB and the Express backend are running.'}
        </p>
        <Button onClick={loadSummary} className="mt-4">
          <RefreshCw className="w-4 h-4" /> Retry
        </Button>
      </Card>
    );
  }

  const {
    kpis,
    expiringItems,
    lowStockItems,
    upcomingReminders,
    expenseAnalytics,
    lpgForecast,
    settings,
  } = data;

  const symbol = settings?.currencySymbol || currencySymbol;
  const reminderSubtext =
    kpis.overdueRemindersCount > 0
      ? `${kpis.overdueRemindersCount} overdue alert(s)`
      : 'All upcoming on schedule';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            {settings?.householdName || 'HomeSync Household'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Household Overview
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Track groceries, expenses, food expiry, LPG usage, and smart reminders in one view.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={loadSummary}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </Button>
          <Button size="sm" onClick={() => onNavigate('recipes')}>
            <Sparkles className="w-3.5 h-3.5" /> Cook With Expiring Items
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Inventory Items"
          value={kpis.totalInventory}
          subtext={`${kpis.lowStockCount} low stock · ${kpis.expiringSoonCount} expiring`}
          icon={Package}
          tone="emerald"
          onClick={() => onNavigate('inventory')}
        />
        <StatCard
          label="Monthly Spend"
          value={formatCurrency(kpis.monthlySpend, symbol)}
          subtext={`${kpis.budgetUtilization}% of ${formatCurrency(kpis.monthlyBudget, symbol)} budget`}
          icon={Wallet}
          tone={kpis.budgetUtilization > 90 ? 'red' : 'sky'}
          onClick={() => onNavigate('expenses')}
        />
        <StatCard
          label="Shopping Pending"
          value={kpis.pendingShoppingCount}
          subtext={`Est. ${formatCurrency(kpis.pendingShoppingEstimate, symbol)}`}
          icon={ShoppingCart}
          tone="violet"
          onClick={() => onNavigate('shopping')}
        />
        <StatCard
          label="Active Reminders"
          value={kpis.pendingRemindersCount}
          subtext={reminderSubtext}
          icon={Bell}
          tone={kpis.overdueRemindersCount > 0 ? 'red' : 'amber'}
          onClick={() => onNavigate('reminders')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <SpendingTrendCard
          monthlyTrend={expenseAnalytics.monthlyTrend}
          budgetUtilization={kpis.budgetUtilization}
          currencySymbol={symbol}
          onOpenExpenses={() => onNavigate('expenses')}
        />
        <LpgStatusWidget
          lpgForecast={lpgForecast}
          onManage={() => onNavigate('reminders')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expiring Soon */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Expiring Soon</h3>
            <Badge tone={expiringItems.length > 0 ? 'amber' : 'emerald'}>
              {expiringItems.length}
            </Badge>
          </div>
          {expiringItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No items expiring soon. Nice work!</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {expiringItems.map((item) => {
                const isUrgent = item.isExpired || item.daysToExpiry <= 1;
                const badgeText = item.isExpired ? 'Expired' : `${item.daysToExpiry}d left`;

                return (
                  <li key={item._id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.quantity} {item.unit} · {item.location}
                      </p>
                    </div>
                    <Badge tone={isUrgent ? 'red' : 'amber'}>{badgeText}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <Button
            variant="soft"
            size="sm"
            className="w-full mt-4"
            onClick={() => onNavigate('recipes')}
          >
            <Sparkles className="w-3.5 h-3.5" /> Generate Recipes for These
          </Button>
        </Card>

        {/* Low Stock */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Low Stock / Running Out</h3>
            <Badge tone={lowStockItems.length > 0 ? 'red' : 'emerald'}>
              {lowStockItems.length}
            </Badge>
          </div>
          {lowStockItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">All inventory levels look healthy.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStockItems.map((item) => {
                const stockLabel =
                  item.estimatedDaysToRunOut !== null
                    ? `~${item.estimatedDaysToRunOut}d`
                    : 'Restock';

                return (
                  <li key={item._id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.quantity} / min {item.minStock} {item.unit}
                      </p>
                    </div>
                    <Badge tone={item.isLowStock ? 'red' : 'sky'}>{stockLabel}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <Button
            variant="secondary"
            size="sm"
            className="w-full mt-4"
            onClick={() => onNavigate('shopping')}
          >
            Smart Shopping Assistant <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Card>

        {/* Upcoming Reminders */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Upcoming Reminders</h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('reminders')}>
              All <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          {upcomingReminders.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No pending reminders right now.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingReminders.map((reminder) => {
                const isOverdue = new Date(reminder.dueDate) < new Date();
                let badgeTone = 'slate';
                if (isOverdue) badgeTone = 'red';
                else if (reminder.priority === 'high') badgeTone = 'amber';

                return (
                  <li key={reminder._id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{reminder.title}</p>
                      <p className="text-xs text-slate-500 capitalize">{reminder.type} reminder</p>
                    </div>
                    <Badge tone={badgeTone}>{relativeDueLabel(reminder.dueDate)}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
