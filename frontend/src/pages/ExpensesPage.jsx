import { useEffect, useState } from 'react';
import { Plus, Wallet, TrendingUp, Target, Receipt } from 'lucide-react';
import { expensesApi } from '../api/endpoints';
import { Badge, Button, Card, LoadingSpinner, StatCard, inputClass } from '../components/ui/primitives';
import { ExpenseCharts } from '../components/expenses/ExpenseCharts';
import { ExpenseTable } from '../components/expenses/ExpenseTable';
import { BudgetModal, ExpenseFormModal } from '../components/expenses/ExpenseModals';
import { currentMonthKey, formatCurrency, formatMonthLabel, toDateInputValue } from '../utils/format';
import { useToast } from '../hooks/useToast';

const createEmptyExpense = () => ({
  title: '',
  amount: '',
  category: 'Groceries',
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: 'UPI',
  store: '',
  notes: '',
});

/**
 * Expenses & Budgets page — tracks monthly household spending,
 * category limits, and 6-month trend charts.
 */
export function ExpensesPage({ currencySymbol = '₹' }) {
  const [month, setMonth] = useState(currentMonthKey());
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [expenseModal, setExpenseModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(createEmptyExpense);
  const [saving, setSaving] = useState(false);

  const [budgetModal, setBudgetModal] = useState(false);
  const [budgetTotal, setBudgetTotal] = useState(15000);
  const [budgetCategories, setBudgetCategories] = useState({});
  const [savingBudget, setSavingBudget] = useState(false);

  const { showToast } = useToast();

  const loadExpensesData = async () => {
    setLoading(true);
    try {
      const [expRes, anaRes] = await Promise.all([
        expensesApi.list({ month, category: categoryFilter }),
        expensesApi.analytics(month),
      ]);
      setExpenses(expRes.data);
      setAnalytics(anaRes.data);
      setBudgetTotal(anaRes.data.totalLimit);
      setBudgetCategories(anaRes.data.categoryLimits || {});
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpensesData();
  }, [month, categoryFilter]);

  const openCreateModal = () => {
    setEditing(null);
    setForm(createEmptyExpense());
    setExpenseModal(true);
  };

  const openEditModal = (expense) => {
    setEditing(expense);
    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: toDateInputValue(expense.date),
      paymentMethod: expense.paymentMethod,
      store: expense.store || '',
      notes: expense.notes || '',
    });
    setExpenseModal(true);
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      const res = editing
        ? await expensesApi.update(editing._id, payload)
        : await expensesApi.create(payload);

      showToast(res.message);
      setExpenseModal(false);
      loadExpensesData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExpense = async (expense) => {
    if (!window.confirm(`Delete expense "${expense.title}"?`)) return;
    try {
      const res = await expensesApi.remove(expense._id);
      showToast(res.message);
      loadExpensesData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setSavingBudget(true);
    try {
      const cleanLimits = {};
      Object.entries(budgetCategories).forEach(([category, value]) => {
        if (value !== '' && Number(value) >= 0) {
          cleanLimits[category] = Number(value);
        }
      });

      const res = await expensesApi.saveBudget({
        month,
        totalLimit: Number(budgetTotal),
        categoryLimits: cleanLimits,
      });
      showToast(res.message);
      setBudgetModal(false);
      loadExpensesData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingBudget(false);
    }
  };

  const overBudget = Boolean(analytics && analytics.remainingBudget < 0);
  const utilization = analytics?.budgetUtilization || 0;

  let progressTone = 'emerald';
  let progressBarColor = 'bg-emerald-500';
  if (overBudget) {
    progressTone = 'red';
    progressBarColor = 'bg-red-500';
  } else if (utilization > 80) {
    progressTone = 'amber';
    progressBarColor = 'bg-amber-500';
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Expenses & Budgets
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Track monthly spending, manage category budgets, and spot household cost trends.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={`${inputClass} w-auto`}
          />
          <Button variant="secondary" onClick={() => setBudgetModal(true)}>
            <Target className="w-4 h-4" /> Set Budget
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="w-4 h-4" /> Record Expense
          </Button>
        </div>
      </div>

      {loading && !analytics ? (
        <LoadingSpinner label="Loading expense analytics..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label={`Spent (${formatMonthLabel(month).split(' ')[0]})`}
              value={formatCurrency(analytics?.totalSpent, currencySymbol)}
              subtext={`${analytics?.transactionCount || 0} transaction(s)`}
              icon={Wallet}
              tone={overBudget ? 'red' : 'emerald'}
            />
            <StatCard
              label="Monthly Budget"
              value={formatCurrency(analytics?.totalLimit, currencySymbol)}
              subtext={`${utilization}% utilized`}
              icon={Target}
              tone="sky"
            />
            <StatCard
              label={overBudget ? 'Over Budget By' : 'Remaining Budget'}
              value={formatCurrency(Math.abs(analytics?.remainingBudget || 0), currencySymbol)}
              subtext={overBudget ? 'Consider curbing non-essentials' : 'Safe spending room'}
              icon={TrendingUp}
              tone={overBudget ? 'red' : 'emerald'}
            />
            <StatCard
              label="Avg. Purchase"
              value={formatCurrency(analytics?.averageTransaction, currencySymbol)}
              subtext="Per recorded transaction"
              icon={Receipt}
              tone="violet"
            />
          </div>

          {analytics && (
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-sm font-bold text-slate-900">
                  {formatMonthLabel(month)} Budget Progress
                </span>
                <Badge tone={progressTone}>{utilization}% used</Badge>
              </div>
              <div className="h-3.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${progressBarColor}`}
                  style={{ width: `${Math.min(100, utilization)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Spent: {formatCurrency(analytics.totalSpent, currencySymbol)}</span>
                <span>Limit: {formatCurrency(analytics.totalLimit, currencySymbol)}</span>
              </div>
            </Card>
          )}

          <ExpenseCharts analytics={analytics} month={month} currencySymbol={currencySymbol} />

          <ExpenseTable
            expenses={expenses}
            categoryFilter={categoryFilter}
            currencySymbol={currencySymbol}
            onCategoryChange={setCategoryFilter}
            onAddFirst={openCreateModal}
            onEdit={openEditModal}
            onDelete={handleDeleteExpense}
          />
        </>
      )}

      <ExpenseFormModal
        open={expenseModal}
        editing={editing}
        form={form}
        saving={saving}
        currencySymbol={currencySymbol}
        onChange={setForm}
        onClose={() => setExpenseModal(false)}
        onSubmit={handleSaveExpense}
      />

      <BudgetModal
        open={budgetModal}
        month={month}
        totalLimit={budgetTotal}
        categoryLimits={budgetCategories}
        saving={savingBudget}
        currencySymbol={currencySymbol}
        onTotalChange={setBudgetTotal}
        onCategoryChange={setBudgetCategories}
        onClose={() => setBudgetModal(false)}
        onSubmit={handleSaveBudget}
      />
    </div>
  );
}
