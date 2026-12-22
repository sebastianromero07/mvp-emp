import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  ArrowLeftRight,
  Info,
  MoreHorizontal,
  Sparkles,
  Trash2,
  CheckCircle2,
  Receipt,
} from 'lucide-react';

export function MetaDetailView({
  meta,
  allMetas,
  onBack,
  onDeposit,
  onMoveToMeta,
  onDeleteMeta,
}) {
  const [activePanel, setActivePanel] = useState(null); // 'add' | 'move' | 'info' | 'more' | null
  const [amountInput, setAmountInput] = useState('100');
  const [moveTargetId, setMoveTargetId] = useState(() => {
    const other = allMetas.find((m) => m.id !== meta.id);
    return other ? other.id : '';
  });
  const [moveAmount, setMoveAmount] = useState('50');
  const [feedback, setFeedback] = useState('');

  const pct = Math.min(100, Math.round((meta.savedPen / meta.targetPen) * 100));
  const remaining = Math.max(0, meta.targetPen - meta.savedPen);
  const earnedThisMonth = Number(((meta.savedPen * 0.038) / 12).toFixed(2));
  const earnedAllTime = Number((earnedThisMonth * 3.2).toFixed(2));
  const progressThisMonth = (meta.transactions || []).reduce(
    (acc, t) => (t.type === 'deposit' ? acc + t.amountPen : acc),
    0
  );

  const handleDepositSubmit = (e) => {
    e.preventDefault();
    const val = Number(amountInput);
    if (!val || val <= 0) return;
    onDeposit(meta.id, val);
    setFeedback(`Aportaste S/ ${val.toFixed(2)} a ${meta.name}.`);
    setActivePanel(null);
    setTimeout(() => setFeedback(''), 2200);
  };

  const handleMoveSubmit = (e) => {
    e.preventDefault();
    const val = Number(moveAmount);
    if (!val || val <= 0 || val > meta.savedPen || !moveTargetId) return;
    onMoveToMeta(meta.id, moveTargetId, val);
    setFeedback(`Moviste S/ ${val.toFixed(2)} a otra meta.`);
    setActivePanel(null);
    setTimeout(() => setFeedback(''), 2200);
  };

  return (
    <div className="space-y-4 pb-28 animate-fade-in">
      {/* Hero superior estilo Revolut con colores de Bolsillo (Indigo + Emerald) */}
      <div className="rounded-3xl bg-gradient-to-b from-indigo-600 via-indigo-700 to-slate-900 dark:from-indigo-700 dark:via-indigo-950 dark:to-slate-950 text-white p-5 shadow-xl shadow-indigo-500/20 space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Metas</span>
          </button>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30">
            {pct}% completado
          </span>
        </div>

        {/* Saldo principal */}
        <div className="text-center space-y-1.5 pt-1">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
            {meta.name}
          </p>
          <p className="text-4xl font-black font-mono tracking-tight">
            S/ {meta.savedPen.toLocaleString('es-PE')}
          </p>
          <p className="text-xs font-semibold text-emerald-300">
            3.80% APY estimado • Meta S/ {meta.targetPen.toLocaleString('es-PE')}
          </p>
          <div className="pt-1.5">
            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'info' ? null : 'info')}
              className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Bóveda DeFindex
            </button>
          </div>
        </div>

        {/* Puntos indicadores */}
        <div className="flex items-center justify-center gap-1.5 pt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          <span className="w-4 h-1.5 rounded-full bg-white" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
        </div>

        {/* 4 Acciones Circulares */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'add' ? null : 'add')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-emerald-500 transition-colors flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold text-indigo-100">Aportar</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'move' ? null : 'move')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-white/25 transition-colors flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold text-indigo-100">Mover</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'info' ? null : 'info')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-white/25 transition-colors flex items-center justify-center">
              <Info className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold text-indigo-100">Info</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'more' ? null : 'more')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-white/25 transition-colors flex items-center justify-center">
              <MoreHorizontal className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold text-indigo-100">Más</span>
          </button>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Panel contextual según acción */}
      {activePanel === 'add' && (
        <form
          onSubmit={handleDepositSubmit}
          className="rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/35 p-4 space-y-3 shadow-sm"
        >
          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
            ¿Cuánto deseas aportar a {meta.name}?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[50, 100, 250].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmountInput(String(preset))}
                className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  Number(amountInput) === preset
                    ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-500 text-indigo-700 dark:text-indigo-200'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                +S/ {preset}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              step="1"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="flex-1 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        </form>
      )}

      {activePanel === 'move' && (
        <form
          onSubmit={handleMoveSubmit}
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm"
        >
          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
            Mover dinero a otra meta
          </p>
          <select
            value={moveTargetId}
            onChange={(e) => setMoveTargetId(e.target.value)}
            className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {allMetas
              .filter((m) => m.id !== meta.id)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (S/ {m.savedPen.toLocaleString('es-PE')})
                </option>
              ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              max={meta.savedPen}
              value={moveAmount}
              onChange={(e) => setMoveAmount(e.target.value)}
              className="flex-1 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold cursor-pointer"
            >
              Mover
            </button>
          </div>
        </form>
      )}

      {activePanel === 'info' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs shadow-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Objetivo total</span>
            <span className="font-bold font-mono text-slate-900 dark:text-white">
              S/ {meta.targetPen.toLocaleString('es-PE')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Falta para cumplirla</span>
            <span className="font-bold font-mono text-indigo-600 dark:text-indigo-400">
              S/ {remaining.toLocaleString('es-PE')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Estrategia</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              Bóveda DeFindex USDC (+3.8% APY)
            </span>
          </div>
        </div>
      )}

      {activePanel === 'more' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <button
            type="button"
            onClick={() => onDeleteMeta(meta.id)}
            className="w-full py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar esta meta</span>
          </button>
        </div>
      )}

      {/* Movimientos recientes */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
        {!meta.transactions || meta.transactions.length === 0 ? (
          <div className="flex items-center gap-3 py-1">
            <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Aún no hay movimientos este mes
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Movimientos recientes
            </p>
            {meta.transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between text-xs py-1.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {tx.label}
                </span>
                <span
                  className={`font-mono font-bold ${
                    tx.type === 'deposit'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-300'
                  }`}
                >
                  {tx.type === 'deposit' ? '+' : '-'}S/ {tx.amountPen.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dos tarjetas inferiores: Ganado este mes & Progreso este mes */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between min-h-[126px]">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Ganado este mes
            </p>
            <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1">
              S/ {earnedThisMonth.toFixed(2)}
            </p>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2">
            <span>Total histórico</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              S/ {earnedAllTime.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between min-h-[126px]">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Progreso este mes
            </p>
            <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1">
              +S/ {progressThisMonth.toFixed(0)}
            </p>
          </div>
          {/* Mini gráfico de tendencia (sparkline) */}
          <svg viewBox="0 0 120 36" className="w-full h-9 overflow-visible">
            <path
              d="M 2 28 L 22 24 L 38 26 L 56 16 L 74 22 L 94 12 L 118 6"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Nota de respaldo */}
      <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/25 px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-indigo-800 dark:text-indigo-200">
        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <span>Tus aportes se invierten automáticamente en DeFindex (USDC).</span>
      </div>
    </div>
  );
}
