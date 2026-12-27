import React, { useState, useEffect } from 'react';
import {
  Home,
  Target,
  TrendingUp,
  Headphones,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import { AuthVaultScreen } from './components/pwa/AuthVaultScreen';
import { DashboardScreen } from './components/pwa/DashboardScreen';
import { MetasScreen } from './components/pwa/MetasScreen';
import { SettingsScreen } from './components/pwa/SettingsScreen';
import { RulesModal } from './components/pwa/RulesModal';
import { SupportModal } from './components/pwa/SupportModal';
import { StrategiesScreen } from './components/pwa/StrategiesScreen';
import {
  registerPasskeyAccount,
  updateUserRules,
  addConsumption,
  createSweepQuote,
  confirmSweepPayment,
  withdrawVaultUsdc,
  loadLocalSession,
  clearLocalSession,
} from './lib/apiClient';
import { fetchTestnetAccountStatus } from './lib/stellarClient';

export default function App() {
  const [dashboard, setDashboard] = useState(() => loadLocalSession());
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'metas' | 'menu' | 'settings'
  const [homeSubView, setHomeSubView] = useState(null); // null | 'deposit' | 'abonar' | 'withdraw'
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(() => {
    try {
      return localStorage.getItem('fincapital_avatar') || '';
    } catch {
      return '';
    }
  });
  const [customFullName, setCustomFullName] = useState(() => {
    try {
      return localStorage.getItem('fincapital_fullname') || '';
    } catch {
      return '';
    }
  });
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

  const refreshTestnetBalance = async (pubKey) => {
    const key = pubKey || dashboard?.stellar?.public_key;
    if (!key) return;
    const st = await fetchTestnetAccountStatus(key);
    if (st.exists) {
      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              stellar: {
                ...prev.stellar,
                xlm_balance: st.xlmBalance,
                usdc_balance: st.usdcBalance,
                has_usdc_trustline: st.hasUsdcTrustline,
              },
              vault: {
                ...prev.vault,
                balance_usdc: Number(st.usdcBalance),
              },
            }
          : prev
      );
    }
  };

  useEffect(() => {
    if (dashboard?.stellar?.public_key) {
      refreshTestnetBalance(dashboard.stellar.public_key);
    }
  }, []);

  const handleRegistered = async (email, credentialId, stellarMeta = {}) => {
    const res = await registerPasskeyAccount(email, credentialId, stellarMeta);
    setDashboard(res.data);
    setActiveTab('dashboard');
    setHomeSubView(null);
    refreshTestnetBalance(res.data?.stellar?.public_key);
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
  const defaultName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const userName = customFullName || defaultName;
  const showHeader = activeTab === 'dashboard' && homeSubView === null;

  const handleChangeAvatar = (url) => {
    setAvatarUrl(url);
    try {
      localStorage.setItem('fincapital_avatar', url);
    } catch {
      // ignore
    }
  };

  const handleChangeUserName = (newName) => {
    setCustomFullName(newName);
    try {
      localStorage.setItem('fincapital_fullname', newName);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white transition-colors">
      {/* Header móvil: oculto en Perfil, Depositar, Retirar y Abonar */}
      {showHeader && (
        <header className="w-full bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 shadow-xs pt-6 pb-3.5 sm:pt-4">
          <div className="max-w-md mx-auto px-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
              title="Mi perfil"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-emerald-500 text-white flex items-center justify-center overflow-hidden shadow-xs shrink-0 ring-2 ring-indigo-500/20 group-hover:ring-indigo-500/50 transition-all">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-black tracking-tight leading-none text-slate-900 dark:text-white truncate">
                  {userName}
                </span>
                <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  Mi perfil
                </span>
              </div>
            </button>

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
                onClick={() => setIsSupportOpen(true)}
                title="Soporte y ayuda"
                aria-label="Soporte y ayuda"
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
              >
                <Headphones className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Contenido principal */}
      <main className={`max-w-md mx-auto px-4 ${showHeader ? 'pt-4' : 'pt-6'}`}>
        {activeTab === 'dashboard' && (
          <DashboardScreen
            dashboard={dashboard}
            activeSubView={homeSubView}
            onChangeSubView={setHomeSubView}
            onAddConsumption={handleAddConsumption}
            onCreateQuote={handleCreateQuote}
            onConfirmSweep={handleConfirmSweep}
            onWithdraw={handleWithdraw}
            onRefreshTestnet={() => refreshTestnetBalance()}
            onGoToRules={() => setIsRulesOpen(true)}
          />
        )}
        {activeTab === 'metas' && (
          <MetasScreen vaultBalanceUsdc={dashboard.vault.balance_usdc} />
        )}
        {activeTab === 'strategies' && (
          <StrategiesScreen vaultBalanceUsdc={dashboard.vault.balance_usdc} />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            userName={userName}
            email={dashboard.email}
            avatarUrl={avatarUrl}
            onChangeAvatar={handleChangeAvatar}
            onChangeUserName={handleChangeUserName}
            stellarPublicKey={dashboard.stellar?.public_key}
            vaultBalanceUsdc={dashboard.vault?.balance_usdc}
            pendingPen={dashboard.piggybank?.pending_pen}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onOpenSupport={() => setIsSupportOpen(true)}
            onOpenRules={() => setIsRulesOpen(true)}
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

      {/* Ventana de Soporte y Ayuda */}
      <SupportModal
        isOpen={isSupportOpen}
        userName={userName}
        onClose={() => setIsSupportOpen(false)}
      />

      {/* Footer flotante estilo cápsula (oculto dentro de Perfil y sub-vistas deslizantes) */}
      {activeTab !== 'settings' && homeSubView === null && (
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
              onClick={() => setActiveTab('strategies')}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                activeTab === 'strategies'
                  ? 'text-white bg-indigo-600 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Estrategias</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
