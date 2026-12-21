import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Wallet,
  ShoppingCart,
  Sparkles,
  Bell,
  Settings,
  Menu,
  X,
  Home,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'inventory', label: 'Smart Inventory', icon: Package },
  { id: 'expenses', label: 'Expenses & Budget', icon: Wallet },
  { id: 'shopping', label: 'Shopping List', icon: ShoppingCart },
  { id: 'recipes', label: 'AI Recipes', icon: Sparkles },
  { id: 'reminders', label: 'Reminders & LPG', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  activePage,
  onNavigate,
  householdName,
  user,
  onLogout,
  badges = {},
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const renderNav = () => (
    <nav className="flex flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const active = activePage === id;
        const badgeCount = badges[id];
        const linkStyle = active
          ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';
        const iconStyle = active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600';
        const badgeStyle = active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800';

        return (
          <button
            key={id}
            onClick={() => handleSelect(id)}
            className={`group flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${linkStyle}`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Icon className={`w-4 h-4 shrink-0 ${iconStyle}`} />
              <span className="truncate">{label}</span>
            </span>
            {badgeCount > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${badgeStyle}`}>
                {badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const renderUserFooter = () => (
    <div className="p-4 border-t border-slate-100 space-y-3">
      <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3">
        <p className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          Zero-Waste Tip
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/80">
          Use AI Recipes to prioritize ingredients expiring in the next 4 days.
        </p>
      </div>

      {user && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            onClick={onLogout}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer shrink-0"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F7]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200/80 bg-white sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
            <Home className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-tight text-slate-900">HomeSync</h1>
            <p className="text-xs text-slate-500 truncate">{householdName || 'Smart Household'}</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">{renderNav()}</div>
        {renderUserFooter()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-2xl h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Home className="w-4 h-4" />
                </div>
                <div>
                  <h1 className="text-base font-extrabold text-slate-900">HomeSync</h1>
                  <p className="text-xs text-slate-500">{householdName || 'Smart Household'}</p>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNav()}</div>
            {renderUserFooter()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/95 backdrop-blur border-b border-slate-200/80">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-emerald-600" />
            <span className="font-bold text-slate-900 text-sm">HomeSync</span>
          </div>
          <button
            onClick={() => handleSelect('recipes')}
            className="rounded-xl p-2 text-emerald-600 hover:bg-emerald-50"
            aria-label="AI Recipes"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
