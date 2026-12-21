import { useState } from 'react';
import { Home, Eye, EyeOff, Sparkles, ShieldCheck } from 'lucide-react';
import { Button, Card, Field, inputClass } from '../components/ui/primitives';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const DEMO_CREDENTIALS = {
  email: 'demo@homesync.app',
  password: 'DemoUser123',
};

/**
 * Combined Login & Register screen shown when the user is signed out.
 */
export function AuthPage() {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    householdName: '',
  });

  const { login, register } = useAuth();
  const { showToast } = useToast();

  const isLogin = mode === 'login';

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const fillDemoAccount = () => {
    setMode('login');
    setError('');
    setForm((prev) => ({
      ...prev,
      email: DEMO_CREDENTIALS.email,
      password: DEMO_CREDENTIALS.password,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = isLogin
        ? await login({ email: form.email, password: form.password })
        : await register({
            name: form.name,
            email: form.email,
            password: form.password,
            householdName: form.householdName,
          });
      showToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-white animate-fade-in">
        {/* Left Feature Panel */}
        <div className="bg-emerald-700 text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <Home className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">HomeSync</h1>
                <p className="text-xs text-emerald-100">Smart Household Management</p>
              </div>
            </div>

            <h2 className="mt-8 text-2xl sm:text-3xl font-extrabold leading-tight">
              Keep groceries, budgets, and reminders in sync.
            </h2>
            <p className="mt-3 text-sm text-emerald-100 leading-relaxed">
              Track expiring food, predict LPG cylinder refills, auto-build shopping lists, and
              generate zero-waste recipes powered by Google Gemini.
            </p>
          </div>

          <div className="space-y-3 text-xs text-emerald-50">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>AI recipe suggestions prioritizing expiring ingredients</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>Private household workspace protected with JWT & bcrypt</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isLogin ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !isLogin ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          <h3 className="text-xl font-extrabold text-slate-900">
            {isLogin ? 'Welcome back' : 'Create your household account'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            {isLogin
              ? 'Sign in to access your inventory, expenses, and reminders.'
              : 'Get started with your own private HomeSync dashboard.'}
          </p>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <Field label="Full Name" required>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="e.g., Sagar Gadave"
                    className={inputClass}
                  />
                </Field>

                <Field label="Household Name (optional)">
                  <input
                    value={form.householdName}
                    onChange={(e) => updateField('householdName', e.target.value)}
                    placeholder="e.g., Greenview Family Home"
                    className={inputClass}
                  />
                </Field>
              </>
            )}

            <Field label="Email Address" required>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </Field>

            <Field label="Password" required>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={isLogin ? 1 : 6}
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder={isLogin ? 'Enter your password' : 'At least 6 characters'}
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>

            <Button type="submit" loading={submitting} size="lg" className="w-full mt-2">
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {isLogin && (
            <Card className="mt-5 p-3.5 bg-slate-50 border-slate-200 flex items-center justify-between gap-2">
              <div className="text-[11px] text-slate-600 min-w-0">
                <p className="font-semibold text-slate-800">Seeded Demo Account</p>
                <p className="truncate font-mono">{DEMO_CREDENTIALS.email}</p>
                <p className="font-mono">Password: {DEMO_CREDENTIALS.password}</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={fillDemoAccount}>
                Use Demo
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
