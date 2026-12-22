import React, { useState } from 'react';
import {
  PiggyBank,
  Target,
  QrCode,
  Settings,
  LogOut,
  Wallet,
  ShieldCheck,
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header móvil claro */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shadow-xs">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight leading-none text-slate-900">Bolsillo</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-500 font-mono">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>{shortKey}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                apiSource === 'api'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200'
              }`}
            >
              {apiSource === 'api' ? 'Python API' : 'PWA Demo'}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'rules' ? 'dashboard' : 'rules')}
              title="Configuración de Reglas"
              aria-label="Configuración de Reglas"
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Cambiar cuenta"
              className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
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

      {/* Barra de navegación inferior PWA (Tema Claro, Metas en el centro) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xl border-t border-slate-200">
        <div className="max-w-md mx-auto grid grid-cols-3 px-2 py-2">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 py-1.5 rounded-2xl text-[11px] font-bold transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'text-indigo-600 bg-indigo-50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <PiggyBank className="w-5 h-5" />
            <span>Alcancía</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('metas')}
            className={`flex flex-col items-center gap-1 py-1.5 rounded-2xl text-[11px] font-bold transition-colors cursor-pointer ${
              activeTab === 'metas'
                ? 'text-indigo-600 bg-indigo-50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Target className="w-5 h-5" />
            <span>Metas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sweep')}
            className={`flex flex-col items-center gap-1 py-1.5 rounded-2xl text-[11px] font-bold transition-colors cursor-pointer ${
              activeTab === 'sweep'
                ? 'text-emerald-600 bg-emerald-50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-5 h-5" />
            <span>Barrido / Retiro</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
