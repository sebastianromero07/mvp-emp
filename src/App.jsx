import React, { useState, useEffect } from 'react';
import {
  PiggyBank,
  Target,
  QrCode,
  Settings,
  LogOut,
  Wallet,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { SplashScreen } from './components/SplashScreen';
import { AuthVaultScreen } from './components/pwa/AuthVaultScreen';
import { DashboardScreen } from './components/pwa/DashboardScreen';
import { MetasScreen } from './components/pwa/MetasScreen';
import { RulesScreen } from './components/pwa/RulesScreen';
import { SweepWithdrawScreen } from './components/pwa/SweepWithdrawScreen';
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
  const [showSplash, setShowSplash] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [apiSource, setApiSource] = useState('local');
  const [activeTab, setActiveTab] = useState('dashboard');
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
    setApiSource(res.source);
    setActiveTab('dashboard');
  };

  const handleSaveRules = async (nextRules) => {
    const res = await updateUserRules(dashboard.user_id, nextRules);
    setDashboard(res.data);
    setApiSource(res.source);
  };

  const handleAddConsumption = async (payload) => {
    const res = await addConsumption(dashboard.user_id, payload);
    setDashboard(res.data);
    setApiSource(res.source);
    return res.added;
  };

  const handleCreateQuote = async () => {
    const res = await createSweepQuote(dashboard.user_id);
    setApiSource(res.source);
    return res.quote;
  };

  const handleConfirmSweep = async (refCode, paidAmountPen, sig) => {
    const res = await confirmSweepPayment(dashboard.user_id, refCode, paidAmountPen, sig);
    setDashboard(res.data);
    setApiSource(res.source);
  };

  const handleWithdraw = async (payload) => {
    const res = await withdrawVaultUsdc(dashboard.user_id, payload);
    setDashboard(res.data);
    setApiSource(res.source);
    return res;
  };

  const handleLogout = () => {
    clearLocalSession();
    setDashboard(null);
    setActiveTab('dashboard');
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // Pantalla 1: Registro y Bóveda Instantánea (30 segundos)
  if (!dashboard) {
    return <AuthVaultScreen onRegistered={handleRegistered} />;
  }

  const shortKey = dashboard.stellar?.public_key
    ? `${dashboard.stellar.public_key.slice(0, 5)}...${dashboard.stellar.public_key.slice(-4)}`
    : 'Stellar';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white transition-colors">
      {/* Header móvil limpio sin solaparse con la barra de estado */}
      <header className="bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 shadow-xs py-3.5">
        <div className="max-w-md mx-auto px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shadow-xs shrink-0">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-black tracking-tight leading-none text-slate-900 dark:text-white">
                Bolsillo
              </h1>
              <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{shortKey}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                apiSource === 'api'
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                  : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
              }`}
            >
              {apiSource === 'api' ? 'Python API' : 'PWA Demo'}
            </span>

            {/* Botón Modo Claro / Oscuro */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Botón Reglas (Configuración) */}
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'rules' ? 'dashboard' : 'rules')}
              title="Configuración de Reglas"
              aria-label="Configuración de Reglas"
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Cambiar cuenta"
              aria-label="Cambiar cuenta"
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-md mx-auto px-4 pt-4">
        {activeTab === 'dashboard' && (
          <DashboardScreen
            dashboard={dashboard}
            onAddConsumption={handleAddConsumption}
            onGoToSweep={() => setActiveTab('sweep')}
          />
        )}
        {activeTab === 'metas' && (
          <MetasScreen vaultBalanceUsdc={dashboard.vault.balance_usdc} />
        )}
        {activeTab === 'rules' && (
          <RulesScreen
            rules={dashboard.rules}
            onSaveRules={handleSaveRules}
            onBack={() => setActiveTab('dashboard')}
          />
        )}
        {activeTab === 'sweep' && (
          <SweepWithdrawScreen
            dashboard={dashboard}
            onCreateQuote={handleCreateQuote}
            onConfirmSweep={handleConfirmSweep}
            onWithdraw={handleWithdraw}
          />
        )}
      </main>

      {/* Footer flotante estilo cápsula */}
      <nav className="fixed bottom-4 inset-x-4 z-30 max-w-sm mx-auto rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/80 shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-1.5">
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'text-white bg-indigo-600 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PiggyBank className="w-4 h-4" />
            <span>Alcancía</span>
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
            onClick={() => setActiveTab('sweep')}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'sweep'
                ? 'text-white bg-emerald-600 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Barrido</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
