import React, { useState, useEffect } from 'react';
import {
  Home,
  Target,
  Menu,
  Settings,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import { FinCapitalLogo } from './components/pwa/FinCapitalLogo';
import { AuthVaultScreen } from './components/pwa/AuthVaultScreen';
import { DashboardScreen } from './components/pwa/DashboardScreen';
import { MetasScreen } from './components/pwa/MetasScreen';
import { SettingsScreen } from './components/pwa/SettingsScreen';
import { RulesModal } from './components/pwa/RulesModal';
import { MenuScreen } from './components/pwa/MenuScreen';
import {
  registerPasskeyAccount,
  updateUserRules,
  addConsumption,
  createSweepQuote,
  confirmSweepPayment,
  withdrawVaultUsdc,
  clearLocalSession,
} from './lib/apiClient';

export default function App() {
  const [dashboard, setDashboard] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'metas' | 'menu' | 'settings'
  const [homeSubView, setHomeSubView] = useState(null); // null | 'deposit' | 'abonar' | 'withdraw'
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('bolsillo_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('bolsillo_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const handleRegistered = async (email, credentialId) => {
    const res = await registerPasskeyAccount(email, credentialId);
    setDashboard(res.data);
    setActiveTab('dashboard');
    setHomeSubView(null);
  };

  const handleSaveRules = async (nextRules) => {
    const res = await updateUserRules(dashboard.user_id, nextRules);
    setDashboard(res.data);
  };

  const handleAddConsumption = async (payload) => {
    const res = await addConsumption(dashboard.user_id, payload);
    setDashboard(res.data);
    return res.added;
  };

  const handleCreateQuote = async () => {
    const res = await createSweepQuote(dashboard.user_id);
    return res.quote;
  };

  const handleConfirmSweep = async (refCode, paidAmountPen, sig) => {
    const res = await confirmSweepPayment(dashboard.user_id, refCode, paidAmountPen, sig);
    setDashboard(res.data);
  };

  const handleWithdraw = async (payload) => {
    const res = await withdrawVaultUsdc(dashboard.user_id, payload);
    setDashboard(res.data);
    return res;
  };

  const handleLogout = () => {
    clearLocalSession();
    setDashboard(null);
    setIsRulesOpen(false);
    setHomeSubView(null);
    setActiveTab('dashboard');
  };

  if (!dashboard) {
    return <AuthVaultScreen onRegistered={handleRegistered} />;
  }

  const rawName = (dashboard.email || 'Usuario').split('@')[0].replace(/[._-]+/g, ' ');
  const userName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white transition-colors">
      {/* Header móvil limpio y responsivo */}
      <header className="w-full bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 shadow-xs pt-6 pb-3.5 sm:pt-4">
        <div className="max-w-md mx-auto px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FinCapitalLogo className="w-9 h-9" />
            <div className="min-w-0">
              <h1 className="text-sm font-black tracking-tight leading-none text-slate-900 dark:text-white truncate">
                FinCapital
              </h1>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <User className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate">{userName}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'settings' ? 'dashboard' : 'settings')}
              title="Configuración"
              aria-label="Configuración"
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-md mx-auto px-4 pt-4">
        {activeTab === 'dashboard' && (
          <DashboardScreen
            dashboard={dashboard}
            activeSubView={homeSubView}
            onChangeSubView={setHomeSubView}
            onAddConsumption={handleAddConsumption}
            onCreateQuote={handleCreateQuote}
            onConfirmSweep={handleConfirmSweep}
            onWithdraw={handleWithdraw}
            onGoToRules={() => setIsRulesOpen(true)}
          />
        )}
        {activeTab === 'metas' && (
          <MetasScreen vaultBalanceUsdc={dashboard.vault.balance_usdc} />
        )}
        {activeTab === 'menu' && (
          <MenuScreen
            history={dashboard.history}
            onOpenDeposit={() => {
              setActiveTab('dashboard');
              setHomeSubView('deposit');
            }}
            onOpenAbonar={() => {
              setActiveTab('dashboard');
              setHomeSubView('abonar');
            }}
            onOpenWithdraw={() => {
              setActiveTab('dashboard');
              setHomeSubView('withdraw');
            }}
            onOpenRules={() => setIsRulesOpen(true)}
            onOpenMetas={() => setActiveTab('metas')}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            userName={userName}
            email={dashboard.email}
            stellarPublicKey={dashboard.stellar?.public_key}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onBack={() => setActiveTab('dashboard')}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Ventana flotante de Reglas */}
      <RulesModal
        isOpen={isRulesOpen}
        rules={dashboard.rules}
        onSaveRules={handleSaveRules}
        onClose={() => setIsRulesOpen(false)}
      />

      {/* Footer flotante estilo cápsula (Inicio | Metas | Menú) */}
      <nav className="fixed bottom-4 inset-x-4 z-30 max-w-sm mx-auto rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/80 shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-1.5">
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setHomeSubView(null);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'text-white bg-indigo-600 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Inicio</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('metas')}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'metas'
                ? 'text-white bg-indigo-600 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>Metas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'menu'
                ? 'text-white bg-indigo-600 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Menu className="w-4 h-4" />
            <span>Menú</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
