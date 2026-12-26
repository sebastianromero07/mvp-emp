import React, { useState } from 'react';
import {
  TrendingUp,
  ShieldCheck,
  ArrowLeft,
  ExternalLink,
  Fingerprint,
  CheckCircle2,
  Sliders,
  LockOpen,
  ChevronRight,
  Target,
  Wallet,
} from 'lucide-react';
import { signStellarActionWithPasskey } from '../../lib/stellarClient';

const STRATEGIES = [
  {
    id: 'conservative-blend',
    name: 'Ahorro Conservador',
    protocol: 'vía DeFindex / Blend (USDC)',
    risk: 'Bajo',
    description:
      'Préstamos sobrecolateralizados con retiro inmediato sin periodo de bloqueo.',
    apyVariable: 3.85,
    tvl: '$4.8M USD',
    withdrawalLabel: '24/7 sin bloqueo',
    audits: [
      { name: 'OtterSec', url: 'https://docs.defindex.io' },
      { name: 'Halborn', url: 'https://docs.defindex.io' },
      { name: 'Runtime Verification', url: 'https://docs.defindex.io' },
    ],
    contractUrl:
      'https://stellar.expert/explorer/testnet/contract/CDEFINDEXVAULTUSDCSTELLARSOROBANPERU0001',
    accent: 'from-indigo-600 via-indigo-700 to-slate-900',
    badgeColor:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  },
  {
    id: 'rwa-treasury',
    name: 'Respaldo Institucional (RWA)',
    protocol: 'vía Bonos del Tesoro tokenizados (Centrifuge deJTRSY / fondos monetarios en Stellar)',
    risk: 'Bajo',
    description:
      'Rendimiento vinculado a deuda estadounidense de corto plazo.',
    apyVariable: 4.65,
    tvl: '$12.4M USD',
    withdrawalLabel: '24/7 sin bloqueo',
    audits: [
      { name: 'OtterSec', url: 'https://docs.defindex.io' },
      { name: 'Halborn', url: 'https://docs.defindex.io' },
    ],
    contractUrl:
      'https://stellar.expert/explorer/testnet/contract/CRWATREASURYSTELLARBONOSUSA0000000002',
    accent: 'from-sky-600 via-indigo-700 to-slate-900',
    badgeColor:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  },
  {
    id: 'balanced-multi',
    name: 'Crecimiento Balanceado',
    protocol: 'vía DeFindex Multi-estrategia (Blend + Backstop / liquidez)',
    risk: 'Moderado',
    description:
      'Combina mercados de crédito con módulos de respaldo para buscar mayor tasa variable.',
    apyVariable: 6.4,
    tvl: '$2.1M USD',
    withdrawalLabel: '24/7 sin bloqueo',
    audits: [
      { name: 'OtterSec', url: 'https://docs.defindex.io' },
      { name: 'Halborn', url: 'https://docs.defindex.io' },
      { name: 'Runtime Verification', url: 'https://docs.defindex.io' },
    ],
    contractUrl:
      'https://stellar.expert/explorer/testnet/contract/CDEFINDEXMULTISTRATEGYBACKSTOP0000003',
    accent: 'from-emerald-600 via-emerald-700 to-slate-900',
    badgeColor:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
  },
];

const SAMPLE_GOALS = [
  'Comprar Laptop',
  'Pagar Universidad',
  'Comprar Auto',
  'Comprar Casa',
  'Viaje Soñado',
];

export function StrategiesScreen({ vaultBalanceUsdc = 42.15 }) {
  const [riskFilter, setRiskFilter] = useState('Todas'); // 'Todas' | 'Bajo' | 'Moderado'
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [simAmount, setSimAmount] = useState(100);
  const [showExecute, setShowExecute] = useState(false);
  const [execTarget, setExecTarget] = useState('free'); // 'free' | 'goal'
  const [selectedGoal, setSelectedGoal] = useState(SAMPLE_GOALS[0]);
  const [execAmount, setExecAmount] = useState('25');
  const [signing, setSigning] = useState(false);
  const [execSuccess, setExecSuccess] = useState('');

  const filtered = STRATEGIES.filter(
    (s) => riskFilter === 'Todas' || s.risk === riskFilter
  );

  const handleExecuteStrategy = async (e) => {
    e.preventDefault();
    if (!selectedStrategy) return;
    setSigning(true);
    setExecSuccess('');
    try {
      const sig = await signStellarActionWithPasskey(
        `strategy:${selectedStrategy.id}:${execAmount}`
      );
      const destLabel =
        execTarget === 'goal'
          ? `tu meta "${selectedGoal}"`
          : 'tu saldo libre en Dólares';
      setExecSuccess(
        `¡Estrategia activada! Asignaste $${Number(execAmount).toFixed(2)} USD desde ${destLabel} a ${selectedStrategy.name} (firma: ${sig.slice(0, 14)}...).`
      );
      setShowExecute(false);
    } finally {
      setSigning(false);
    }
  };

  // Nivel 2: Ficha de Análisis y Ejecución
  if (selectedStrategy) {
    const projected1Yr = ((simAmount * selectedStrategy.apyVariable) / 100).toFixed(2);

    return (
      <div className="fixed inset-0 z-40 bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white overflow-y-auto animate-slide-in-right">
        <div className="max-w-md mx-auto px-4 pt-5 pb-12 space-y-4">
          {/* Top bar */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setSelectedStrategy(null);
                setShowExecute(false);
                setExecSuccess('');
              }}
              className="p-2 -ml-2 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Volver a Estrategias"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${selectedStrategy.badgeColor}`}
            >
              Riesgo {selectedStrategy.risk}
            </span>
          </div>

          {/* Hero de Estrategia + Métricas en vivo */}
          <div
            className={`rounded-3xl bg-gradient-to-b ${selectedStrategy.accent} text-white p-5 shadow-xl space-y-4`}
          >
            <div>
              <h2 className="text-xl font-black tracking-tight">
                {selectedStrategy.name}
              </h2>
              <p className="text-xs text-white/80 mt-0.5">
                {selectedStrategy.protocol}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">
                  APY variable
                </p>
                <p className="text-lg font-black font-mono text-emerald-300 mt-0.5">
                  {selectedStrategy.apyVariable.toFixed(2)}%
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">
                  TVL
                </p>
                <p className="text-sm font-black font-mono text-white mt-1">
                  {selectedStrategy.tvl}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">
                  Retiro
                </p>
                <p className="text-[11px] font-bold text-white mt-1 flex items-center gap-1">
                  <LockOpen className="w-3 h-3 text-emerald-300 shrink-0" />
                  <span>24/7</span>
                </p>
              </div>
            </div>

            <p className="text-xs text-white/85 leading-relaxed">
              {selectedStrategy.description}
            </p>
          </div>

          {execSuccess && (
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 p-3.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{execSuccess}</span>
            </div>
          )}

          {/* Simulador rápido */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Simulador rápido
              </span>
              <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400">
                ${simAmount} USD
              </span>
            </div>

            <input
              type="range"
              min="10"
              max="5000"
              step="10"
              value={simAmount}
              onChange={(e) => setSimAmount(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Si depositas <strong className="text-slate-900 dark:text-white">${simAmount}</strong> hoy, al APY variable actual generarías aprox.{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                +${projected1Yr} USD
              </strong>{' '}
              en 1 año.
            </p>
          </div>

          {/* Transparencia y Auditoría */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Transparencia y Auditoría</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedStrategy.audits.map((audit) => (
                <a
                  key={audit.name}
                  href={audit.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                >
                  <span>Auditoría {audit.name}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>

            <a
              href={selectedStrategy.contractUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:border-indigo-400"
            >
              <span>Ver contrato on-chain en Stellar Expert</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>

          {/* Ejecución directa */}
          {!showExecute ? (
            <button
              type="button"
              onClick={() => setShowExecute(true)}
              className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Fingerprint className="w-5 h-5" />
              <span>Usar esta estrategia</span>
            </button>
          ) : (
            <form
              onSubmit={handleExecuteStrategy}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/40 p-4 space-y-3.5 shadow-sm"
            >
              <p className="text-xs font-black text-slate-900 dark:text-white">
                Elige cómo asignar tu estrategia
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExecTarget('free')}
                  className={`p-3 rounded-2xl border text-left text-xs font-bold flex flex-col gap-1 cursor-pointer ${
                    execTarget === 'free'
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-500 text-indigo-700 dark:text-indigo-200'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Wallet className="w-4 h-4" />
                  <span>Desde mi saldo libre</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExecTarget('goal')}
                  className={`p-3 rounded-2xl border text-left text-xs font-bold flex flex-col gap-1 cursor-pointer ${
                    execTarget === 'goal'
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Target className="w-4 h-4" />
                  <span>Asignar a una Meta</span>
                </button>
              </div>

              {execTarget === 'goal' && (
                <select
                  value={selectedGoal}
                  onChange={(e) => setSelectedGoal(e.target.value)}
                  className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {SAMPLE_GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              )}

              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max={vaultBalanceUsdc}
                  step="0.01"
                  value={execAmount}
                  onChange={(e) => setExecAmount(e.target.value)}
                  className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 dark:text-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  USD (disp. ${Number(vaultBalanceUsdc).toFixed(2)})
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowExecute(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={signing}
                  className="flex-[2] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Fingerprint className="w-4 h-4" />
                  <span>{signing ? 'Firmando Passkey...' : 'Firmar con Passkey'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Nivel 1: Catálogo curado (Descubrimiento)
  return (
    <div className="space-y-4 pb-28">
      <div>
        <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span>Estrategias</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Catálogo curado sobre Stellar con liquidez 24/7 y auditoría pública.
        </p>
      </div>

      {/* Filtro por perfil de riesgo */}
      <div className="flex gap-2">
        {['Todas', 'Bajo', 'Moderado'].map((risk) => (
          <button
            key={risk}
            type="button"
            onClick={() => setRiskFilter(risk)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              riskFilter === risk
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {risk === 'Todas' ? 'Todas' : `Riesgo ${risk}`}
          </button>
        ))}
      </div>

      {/* Lista de estrategias */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedStrategy(item)}
            className="w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 p-4 text-left shadow-sm transition-all cursor-pointer space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}
                  >
                    Riesgo {item.risk}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {item.protocol}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="block text-base font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {item.apyVariable.toFixed(2)}%
                </span>
                <span className="block text-[10px] text-slate-400 font-semibold">
                  APY variable
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {item.description}
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">
                TVL {item.tvl} • {item.withdrawalLabel}
              </span>
              <span className="inline-flex items-center gap-0.5 font-bold text-indigo-600 dark:text-indigo-400">
                Ver análisis <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
