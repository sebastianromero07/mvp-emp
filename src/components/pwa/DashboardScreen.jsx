import React, { useState } from 'react';
import {
  PiggyBank,
  TrendingUp,
  Plus,
  Mail,
  Sparkles,
  ArrowUpRight,
  Flame,
  CheckCircle2,
} from 'lucide-react';

const SAMPLE_EMAILS = [
  'BCP: Realizaste un consumo en Starbucks Jockey por S/ 14.20',
  'Yape: Yapeaste S/ 27.40 a Rappi Delivery',
  'Interbank: Consumo en Tambo+ por S/ 9.30',
  'BBVA: Compra en Bembos Miraflores por S/ 23.50',
];

export function DashboardScreen({ dashboard, onAddConsumption, onGoToSweep }) {
  const [showSimulator, setShowSimulator] = useState(false);
  const [rawEmail, setRawEmail] = useState(SAMPLE_EMAILS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const { piggybank, vault } = dashboard;

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!rawEmail.trim()) return;
    setSubmitting(true);
    setFeedback('');
    try {
      const added = await onAddConsumption({ raw_email_text: rawEmail });
      setFeedback(
        `+${added.bank}: ${added.merchant} (S/ ${added.amount_pen.toFixed(2)}) → Sumaste S/ ${added.total_saved_pen.toFixed(2)} a tu alcancía`
      );
      setShowSimulator(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Feedback banner */}
      {feedback && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-800 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Número 1: Tu alcancía pendiente de la quincena */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-white border border-indigo-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <PiggyBank className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Alcancía pendiente de la quincena
              </p>
              <p className="text-xs text-slate-500">
                Juntado de tus últimos {piggybank.consumos_count} consumos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToSweep}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
          >
            <span>Barrer</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-black tracking-tight font-mono text-slate-900">
            S/ {Number(piggybank.pending_pen).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>Redondeos, gustitos y aporte quincenal</span>
          <button
            type="button"
            onClick={() => setShowSimulator((v) => !v)}
            className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Simular consumo</span>
          </button>
        </div>
      </div>

      {/* Número 2: Tu bóveda invertida en USDC */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-white border border-emerald-200 p-5 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Tu bóveda invertida (DeFindex)
              </p>
              <p className="text-xs text-slate-500">{vault.vault_name}</p>
            </div>
          </div>
          <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
            +{vault.apy_percent}% APY
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-black tracking-tight font-mono text-slate-900">
            ${Number(vault.balance_usdc).toFixed(2)}
          </span>
          <span className="text-sm font-extrabold text-emerald-600">USDC</span>
        </div>

        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            +{vault.apy_percent}% APY estimado • +${Number(vault.daily_yield_usdc).toFixed(2)} hoy
          </span>
        </p>
      </div>

      {/* Simulador de correo bancario BCP / Interbank / BBVA / Yape */}
      {showSimulator && (
        <form
          onSubmit={handleSimulate}
          className="rounded-3xl bg-white border border-indigo-200 p-4 space-y-3 shadow-sm animate-fade-in"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
            <Mail className="w-4 h-4" />
            <span>Pega una notificación de BCP, Interbank, BBVA o Yape</span>
          </div>
          <textarea
            rows={2}
            value={rawEmail}
            onChange={(e) => setRawEmail(e.target.value)}
            className="w-full rounded-2xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_EMAILS.map((sample, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRawEmail(sample)}
                className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                Ejemplo {i + 1}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Procesando consumo...' : 'Detectar consumo y aplicar reglas'}
          </button>
        </form>
      )}

      {/* Lista de consumos recientes */}
      <div className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Consumos de esta quincena
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">
            {piggybank.consumptions.length} registros
          </span>
        </div>

        {piggybank.consumptions.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Acabas de barrer tu alcancía. Tus nuevos consumos aparecerán aquí.
          </p>
        ) : (
          <div className="space-y-2">
            {piggybank.consumptions.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      {c.bank}
                    </span>
                    <p className="text-xs font-bold text-slate-900 truncate">{c.merchant}</p>
                    {c.is_guilty_pleasure && (
                      <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" title="Impuesto al gustito" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Consumo: S/ {Number(c.amount_pen).toFixed(2)} • Redondeo S/ {Number(c.rounding_pen).toFixed(2)}
                    {c.guilty_tax_pen > 0 ? ` + Gustito S/ ${Number(c.guilty_tax_pen).toFixed(2)}` : ''}
                  </p>
                </div>
                <span className="text-xs font-black font-mono text-emerald-600 shrink-0">
                  +S/ {Number(c.total_saved_pen).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
