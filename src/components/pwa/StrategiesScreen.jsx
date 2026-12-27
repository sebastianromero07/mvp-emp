import React, { useState, useEffect } from 'react';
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
  BarChart3,
} from 'lucide-react';
import { PinConfirmModal } from './PinConfirmModal';
import { fetchStellarYieldData, fetchPoolChart30d } from '../../lib/defiLlamaClient';

const BASE_STRATEGIES = [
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

const TIMEFRAMES = [
  { id: '1M', days: 30, label: '1M' },
  { id: '3M', days: 90, label: '3M' },
  { id: '6M', days: 180, label: '6M' },
  { id: '1A', days: 365, label: '1A' },
];

function YieldChart30d({ series = [], timeframe, onChangeTimeframe }) {
  const days = TIMEFRAMES.find((t) => t.id === timeframe)?.days || 30;
  const cutoff = Date.now() - days * 86_400_000;
  const ranged = series.filter((pt) => !pt.timestamp || pt.timestamp >= cutoff);
  const baseSeries = ranged.length >= 2 ? ranged : series;

  const safe =
    baseSeries.length >= 2
      ? baseSeries
      : [
          { label: 'Hace 30d', apy: 3.5 },
          { label: 'Hace 15d', apy: 3.7 },
          { label: 'Hoy', apy: 3.85 },
        ];
  const [activeIdx, setActiveIdx] = useState(safe.length - 1);

  useEffect(() => {
    setActiveIdx(safe.length - 1);
  }, [series, timeframe]);

  const apys = safe.map((p) => p.apy);
  const minVal = Math.min(...apys);
  const maxVal = Math.max(...apys);
  const span = Math.max(0.2, maxVal - minVal);
  const width = 280;
  const height = 104;

  const points = safe.map((pt, idx) => {
    const x = (idx / (safe.length - 1)) * width;
    const y = height - 14 - ((pt.apy - minVal) / span) * (height - 28);
    return { x, y, ...pt };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const avg = (apys.reduce((a, b) => a + b, 0) / apys.length).toFixed(2);
  const selectedPt = points[Math.min(activeIdx, points.length - 1)] || points[points.length - 1];
  const midPt = points[Math.floor(points.length / 2)];

  return (
    <div className="space-y-3">
      {/* Selector de rango: 1M / 3M / 6M / 1A */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => onChangeTimeframe(tf.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                timeframe === tf.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
        <span className="text-[10px] font-semibold text-slate-400">
          {safe.length} registros
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2">
          <span className="block text-[10px] text-slate-400 font-bold">Mín {timeframe}</span>
          <span className="text-xs font-mono font-black text-slate-700 dark:text-slate-200">
            {minVal.toFixed(2)}%
          </span>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2">
          <span className="block text-[10px] text-slate-400 font-bold">Promedio</span>
          <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400">
            {avg}%
          </span>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2">
          <span className="block text-[10px] text-slate-400 font-bold">Máx {timeframe}</span>
          <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400">
            {maxVal.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Fecha y APY del punto seleccionado */}
      <div className="flex items-center justify-between text-[11px] px-1">
        <span className="text-slate-500 dark:text-slate-400 font-semibold">
          Fecha: <strong className="text-slate-900 dark:text-white">{selectedPt.label}</strong>
        </span>
        <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
          {selectedPt.apy.toFixed(2)}% APY
        </span>
      </div>

      {/* Gráfica con eje Y (%) y eje X (fechas) */}
      <div className="flex gap-2 items-stretch">
        <div className="flex flex-col justify-between text-[9px] font-mono text-slate-400 py-1 shrink-0 text-right w-9">
          <span>{maxVal.toFixed(1)}%</span>
          <span>{((maxVal + minVal) / 2).toFixed(1)}%</span>
          <span>{minVal.toFixed(1)}%</span>
        </div>

        <div className="flex-1">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24 overflow-visible">
            <defs>
              <linearGradient id="yieldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Líneas guía horizontales */}
            {[14, height / 2, height - 14].map((gy, i) => (
              <line
                key={i}
                x1="0"
                y1={gy}
                x2={width}
                y2={gy}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            ))}

            <path d={areaPath} fill="url(#yieldAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Puntos clicables para inspeccionar cada fecha */}
            {points.map((pt, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <g
                  key={idx}
                  onClick={() => setActiveIdx(idx)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="8" fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? '4.5' : '2.2'}
                    fill={isSelected ? '#10B981' : '#34D399'}
                    stroke={isSelected ? '#FFFFFF' : 'none'}
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>

          {/* Eje X con fechas */}
          <div className="flex justify-between text-[10px] font-semibold text-slate-400 pt-1">
            <span>{points[0]?.label}</span>
            <span>{midPt?.label}</span>
            <span>{points[points.length - 1]?.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StrategiesScreen({ vaultBalanceUsdc = 42.15 }) {
  const [strategies, setStrategies] = useState(BASE_STRATEGIES);
  const [dataSource, setDataSource] = useState('loading');
  const [riskFilter, setRiskFilter] = useState('Todas'); // 'Todas' | 'Bajo' | 'Moderado'
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [chartSeries, setChartSeries] = useState([]);
  const [timeframe, setTimeframe] = useState('6M');
  const [simAmount, setSimAmount] = useState(100);
  const [showExecute, setShowExecute] = useState(false);
  const [execTarget, setExecTarget] = useState('free'); // 'free' | 'goal'
  const [selectedGoal, setSelectedGoal] = useState(SAMPLE_GOALS[0]);
  const [execAmount, setExecAmount] = useState('25');
  const [signing, setSigning] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [execSuccess, setExecSuccess] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchStellarYieldData(BASE_STRATEGIES).then((res) => {
      if (!mounted) return;
      setStrategies(res.strategies);
      setDataSource(res.source);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleOpenStrategy = async (item) => {
    setSelectedStrategy(item);
    setChartSeries(item.history30d || [item.apyVariable - 0.3, item.apyVariable]);
    const series = await fetchPoolChart30d(
      item.poolId,
      item.history30d || [item.apyVariable - 0.3, item.apyVariable]
    );
    setChartSeries(series);
  };

  const filtered = strategies.filter(
    (s) => riskFilter === 'Todas' || s.risk === riskFilter
  );

  const handleExecuteStrategy = async (e) => {
    e.preventDefault();
    if (!selectedStrategy) return;
    setShowPinModal(true);
  };

  const confirmStrategyWithSig = async (sig) => {
    if (!selectedStrategy) return;
    setSigning(true);
    setExecSuccess('');
    try {
      const destLabel =
        execTarget === 'goal'
          ? `tu meta "${selectedGoal}"`
          : 'tu saldo libre en Dólares';
      setExecSuccess(
        `¡Estrategia activada en Testnet! Asignaste $${Number(execAmount).toFixed(2)} USD desde ${destLabel} a ${selectedStrategy.name} (firma: ${sig.slice(0, 14)}...).`
      );
      setShowPinModal(false);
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

          {/* Gráfica histórica (1M / 3M / 6M / 1A - DefiLlama) */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Rendimiento histórico ({timeframe})
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                Base {selectedStrategy.apyBase ?? selectedStrategy.apyVariable}% • Inc. {selectedStrategy.apyReward ?? 0}%
              </span>
            </div>
            <YieldChart30d
              series={chartSeries}
              timeframe={timeframe}
              onChangeTimeframe={setTimeframe}
            />
          </div>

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
                  <span>{signing ? 'Firmando...' : 'Autorizar con PIN / Face ID'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        <PinConfirmModal
          isOpen={showPinModal}
          actionLabel={`${selectedStrategy.name} ($${Number(execAmount).toFixed(2)} USD)`}
          onConfirm={confirmStrategyWithSig}
          onClose={() => setShowPinModal(false)}
        />
      </div>
    );
  }

  const maxApy = Math.max(...strategies.map((s) => s.apyVariable), 1);

  // Nivel 1: Catálogo curado + Comparativa visual
  return (
    <div className="space-y-4 pb-28">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Estrategias</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Alternativas en dólares sobre Stellar con liquidez 24/7.
          </p>
        </div>
        <span
          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
            dataSource === 'defillama'
              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
          }`}
        >
          {dataSource === 'defillama' ? 'DefiLlama en vivo' : 'Datos Stellar'}
        </span>
      </div>

      {/* Gráfica comparativa de rendimientos vs Cuenta Bancaria */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-sm">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <BarChart3 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          Comparativa APY anual estimado (USD)
        </p>
        <div className="space-y-2">
          {strategies.map((s) => (
            <div key={s.id} className="space-y-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-slate-700 dark:text-slate-200 truncate pr-2">{s.name}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {s.apyVariable.toFixed(2)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, (s.apyVariable / maxApy) * 100)}%` }}
                />
              </div>
            </div>
          ))}
          <div className="space-y-1 pt-0.5 opacity-75">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-slate-500 dark:text-slate-400">Cuenta bancaria tradicional</span>
              <span className="font-mono text-slate-500">0.50%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-slate-400"
                style={{ width: `${Math.max(6, (0.5 / maxApy) * 100)}%` }}
              />
            </div>
          </div>
        </div>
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
            onClick={() => handleOpenStrategy(item)}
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
