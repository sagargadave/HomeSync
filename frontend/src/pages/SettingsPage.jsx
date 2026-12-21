import { useEffect, useState } from 'react';
import { Save, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { settingsApi } from '../api/endpoints';
import { Badge, Button, Card, Field, LoadingSpinner, inputClass } from '../components/ui/primitives';
import { useToast } from '../hooks/useToast';

const DIET_OPTIONS = ['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Gluten-Free', 'Dairy-Free'];

export function SettingsPage({ onSettingsUpdated }) {
  const [form, setForm] = useState(null);
  const [geminiMeta, setGeminiMeta] = useState({ configured: false, model: '' });
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    settingsApi
      .get()
      .then((res) => {
        setForm({
          householdName: res.data.householdName,
          currency: res.data.currency,
          membersCount: res.data.membersCount,
          defaultMonthlyBudget: res.data.defaultMonthlyBudget,
          expiryWarningDays: res.data.expiryWarningDays,
          lpgLeadBookingDays: res.data.lpgLeadBookingDays,
          dietaryPreferences: res.data.dietaryPreferences || ['Vegetarian'],
          defaultSpiceLevel: res.data.defaultSpiceLevel || 'Medium',
          defaultMaxCookTime: res.data.defaultMaxCookTime || 30,
        });
        setGeminiMeta({
          configured: res.data.geminiConfigured,
          model: res.data.geminiModel,
        });
      })
      .catch((err) => showToast(err.message, 'error'));
  }, []);

  const toggleDiet = (diet) => {
    setForm((prev) => ({
      ...prev,
      dietaryPreferences: prev.dietaryPreferences.includes(diet)
        ? prev.dietaryPreferences.filter((d) => d !== diet)
        : [...prev.dietaryPreferences, diet],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await settingsApi.update({
        ...form,
        membersCount: Number(form.membersCount),
        defaultMonthlyBudget: Number(form.defaultMonthlyBudget),
        expiryWarningDays: Number(form.expiryWarningDays),
        lpgLeadBookingDays: Number(form.lpgLeadBookingDays),
        defaultMaxCookTime: Number(form.defaultMaxCookTime),
      });
      showToast(res.message);
      onSettingsUpdated?.(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Household Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Configure household defaults for budgeting, expiry warnings, LPG alerts, and AI recipes.
        </p>
      </div>

      <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Google Gemini Integration</p>
            <p className="text-xs text-slate-500">
              Model: <code className="font-mono">{geminiMeta.model}</code> · Configured via{' '}
              <code className="font-mono">backend/.env</code>
            </p>
          </div>
        </div>
        {geminiMeta.configured ? (
          <Badge tone="emerald">
            <CheckCircle2 className="w-3.5 h-3.5" /> Connected
          </Badge>
        ) : (
          <Badge tone="red">
            <AlertCircle className="w-3.5 h-3.5" /> Not Configured
          </Badge>
        )}
      </Card>

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Household Name" required>
              <input
                required
                value={form.householdName}
                onChange={(e) => setForm({ ...form, householdName: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Currency">
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className={inputClass}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </Field>
            <Field label="Household Members">
              <input
                type="number"
                min="1"
                max="20"
                value={form.membersCount}
                onChange={(e) => setForm({ ...form, membersCount: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Default Monthly Budget">
              <input
                type="number"
                min="0"
                value={form.defaultMonthlyBudget}
                onChange={(e) => setForm({ ...form, defaultMonthlyBudget: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Expiry Warning Window (days)">
              <input
                type="number"
                min="1"
                max="14"
                value={form.expiryWarningDays}
                onChange={(e) => setForm({ ...form, expiryWarningDays: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="LPG Booking Lead Time (days before empty)">
              <input
                type="number"
                min="1"
                max="14"
                value={form.lpgLeadBookingDays}
                onChange={(e) => setForm({ ...form, lpgLeadBookingDays: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Default AI Recipe Preferences</h3>
            <div className="flex flex-wrap gap-2">
              {DIET_OPTIONS.map((diet) => {
                const selected = form.dietaryPreferences.includes(diet);
                return (
                  <button
                    key={diet}
                    type="button"
                    onClick={() => toggleDiet(diet)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    {diet}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Default Spice Level">
                <select
                  value={form.defaultSpiceLevel}
                  onChange={(e) => setForm({ ...form, defaultSpiceLevel: e.target.value })}
                  className={inputClass}
                >
                  <option value="Mild">Mild</option>
                  <option value="Medium">Medium</option>
                  <option value="Spicy">Spicy</option>
                </select>
              </Field>
              <Field label="Default Max Cooking Time (mins)">
                <input
                  type="number"
                  min="10"
                  max="180"
                  value={form.defaultMaxCookTime}
                  onChange={(e) => setForm({ ...form, defaultMaxCookTime: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" /> Save Settings
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
