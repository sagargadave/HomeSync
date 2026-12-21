import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { LoadingSpinner } from './components/ui/primitives';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider, useToast } from './hooks/useToast';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ShoppingPage } from './pages/ShoppingPage';
import { RecipesPage } from './pages/RecipesPage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';

function HomeSyncWorkspace() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const [activePage, setActivePage] = useState('dashboard');
  const [meta, setMeta] = useState({
    householdName: user?.householdName || 'HomeSync Household',
    currencySymbol: '₹',
    badges: {},
  });

  const handleDashboardData = (data) => {
    setMeta({
      householdName: data.settings?.householdName || user?.householdName || 'HomeSync Household',
      currencySymbol: data.settings?.currencySymbol || '₹',
      badges: {
        inventory: data.kpis?.expiringSoonCount || 0,
        shopping: data.kpis?.pendingShoppingCount || 0,
        reminders: data.kpis?.overdueRemindersCount || 0,
      },
    });
  };

  const handleSettingsUpdated = (settings) => {
    setMeta((prev) => ({
      ...prev,
      householdName: settings.householdName,
      currencySymbol: settings.currencySymbol,
    }));
  };

  const handleLogout = () => {
    logout();
    setActivePage('dashboard');
    showToast('Signed out successfully', 'info');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'inventory':
        return <InventoryPage currencySymbol={meta.currencySymbol} />;
      case 'expenses':
        return <ExpensesPage currencySymbol={meta.currencySymbol} />;
      case 'shopping':
        return <ShoppingPage currencySymbol={meta.currencySymbol} />;
      case 'recipes':
        return <RecipesPage onNavigate={setActivePage} />;
      case 'reminders':
        return <RemindersPage currencySymbol={meta.currencySymbol} />;
      case 'settings':
        return <SettingsPage onSettingsUpdated={handleSettingsUpdated} />;
      default:
        return (
          <DashboardPage
            onNavigate={setActivePage}
            onDataLoaded={handleDashboardData}
            currencySymbol={meta.currencySymbol}
          />
        );
    }
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      householdName={meta.householdName}
      user={user}
      onLogout={handleLogout}
      badges={meta.badges}
    >
      {renderPage()}
    </AppShell>
  );
}

function AuthGate() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8F7]">
        <LoadingSpinner label="Checking your session..." />
      </div>
    );
  }

  return user ? <HomeSyncWorkspace /> : <AuthPage />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </ToastProvider>
  );
}
