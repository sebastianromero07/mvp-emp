import React, { useState, useEffect } from 'react';
import {
  Plus,
  Mail,
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  ShieldCheck,
  ArrowDownToLine,
} from 'lucide-react';
import { DepositMethodsView } from './DepositMethodsView';
import { SweepWithdrawScreen } from './SweepWithdrawScreen';
import { PinConfirmModal } from './PinConfirmModal';
import {
  fetchTestnetAccountStatus,
  fundWithFriendbotTestnet,
  ensureUsdcTrustlineTestnet,
  getSessionUnlockedSeed,
} from '../../lib/stellarClient';

const SAMPLE_EMAILS = [
  'BCP: Realizaste un consumo en Starbucks Jockey por S/ 14.20',
  'Yape: Yapeaste S/ 27.40 a Rappi Delivery',
  'Interbank: Consumo en Tambo+ por S/ 9.30',
  'BBVA: Compra en Bembos Miraflores por S/ 23.50',
];

function UsFlagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs">
      <rect width="24" height="24" fill="#FFFFFF" />
      <rect y="0" width="24" height="2.4" fill="#DC2626" />
      <rect y="4.8" width="24" height="2.4" fill="#DC2626" />
      <rect y="9.6" width="24" height="2.4" fill="#DC2626" />
      <rect y="14.4" width="24" height="2.4" fill="#DC2626" />
      <rect y="19.2" width="24" height="2.4" fill="#DC2626" />
      <rect width="12" height="12" fill="#1E3A8A" />
      <circle cx="3.5" cy="3.5" r="0.9" fill="#FFFFFF" />
      <circle cx="8.5" cy="3.5" r="0.9" fill="#FFFFFF" />
      <circle cx="6" cy="6" r="0.9" fill="#FFFFFF" />
      <circle cx="3.5" cy="8.5" r="0.9" fill="#FFFFFF" />
      <circle cx="8.5" cy="8.5" r="0.9" fill="#FFFFFF" />
    </svg>
  );
}

export function DashboardScreen({
  dashboard,
  activeSubView,
  onChangeSubView,
  onAddConsumption,
  onCreateQuote,
  onConfirmSweep,
  onWithdraw,
  onRefreshTestnet,
  onGoToRules,
}) {
  const [showSimulator, setShowSimulator] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [rawEmail, setRawEmail] = useState(SAMPLE_EMAILS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [liveXlm, setLiveXlm] = useState(null);
  const [liveUsdc, setLiveUsdc] = useState(null);
  const [hasUsdcTrust, setHasUsdcTrust] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [fundingXlm, setFundingXlm] = useState(false);
  const [showTrustPinModal, setShowTrustPinModal] = useState(false);
  const [trustError, setTrustError] = useState('');

  const { piggybank, vault, stellar } = dashboard;

  useEffect(() => {
    if (!stellar?.public_key) return;
    let active = true;
    fetchTestnetAccountStatus(stellar.public_key).then((st) => {
      if (!active) return;
      if (st.exists) {
        setLiveXlm(st.xlmBalance);
        setLiveUsdc(st.usdcBalance);
        setHasUsdcTrust(st.hasUsdcTrustline);
      }
    });
    return () => {
      active = false;
    };
  }, [showAudit, stellar?.public_key, vault.balance_usdc]);

  const executeActivateTrustline = async (seed) => {
    setFundingXlm(true);
    setTrustError('');
    try {
      await ensureUsdcTrustlineTestnet(seed);
      setHasUsdcTrust(true);
      setShowTrustPinModal(false);
      if (onRefreshTestnet) await onRefreshTestnet();
    } catch (err) {
      setTrustError(err.message || 'No se pudo activar la trustline USDC.');
    } finally {
      setFundingXlm(false);
    }
  };

  const handleActivateTrustline = async () => {
    setTrustError('');
    const seed = getSessionUnlockedSeed();
    if (!seed) {
      setShowTrustPinModal(true);
      return;
    }
    await executeActivateTrustline(seed);
  };

  const handleFundNow = async () => {
    if (!stellar?.public_key) return;
    setFundingXlm(true);
    const fb = await fundWithFriendbotTestnet(stellar.public_key);
    if (fb.funded) {
      setLiveXlm(fb.xlmBalance);
      const seed = getSessionUnlockedSeed();
      if (seed) {
        try {
          await ensureUsdcTrustlineTestnet(seed);
          setHasUsdcTrust(true);
        } catch {
          // ignore
        }
      }
    }
    setFundingXlm(false);
  };

  const handleCopyKey = () => {
    if (!stellar?.public_key || !navigator.clipboard) return;
    navigator.clipboard.writeText(stellar.public_key).then(() => {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 1800);
    });
  };

  // Sub-vistas dentro de la misma pantalla Inicio (sin cambiar de pestaña del footer)
  if (activeSubView === 'deposit') {
    return <DepositMethodsView onBack={() => onChangeSubView(null)} />;
  }
  if (activeSubView === 'abonar') {
    return (
      <SweepWithdrawScreen
        dashboard={dashboard}
        mode="sweep"
        onCreateQuote={onCreateQuote}
        onConfirmSweep={onConfirmSweep}
        onWithdraw={onWithdraw}
        onBack={() => onChangeSubView(null)}
      />
    );
  }
  if (activeSubView === 'withdraw') {
    return (
      <SweepWithdrawScreen
        dashboard={dashboard}
        mode="withdraw"
        onCreateQuote={onCreateQuote}
        onConfirmSweep={onConfirmSweep}
        onWithdraw={onWithdraw}
        onBack={() => {
          onChangeSubView(null);
          if (onRefreshTestnet) onRefreshTestnet();
        }}
      />
    );
  }

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!rawEmail.trim()) return;
    setSubmitting(true);
    setFeedback('');
    try {
      const added = await onAddConsumption({ raw_email_text: rawEmail });
      setFeedback(
        `+${added.bank}: ${added.merchant} (S/ ${added.amount_pen.toFixed(2)}) → Sumaste S/ ${added.total_saved_pen.toFixed(2)} a tu ahorro`
      );
      setShowSimulator(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-28">
      {feedback && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Bloque 1: Tu cuenta en Dólares */}
      <div className="rounded-3xl bg-gradient-to-b from-indigo-600 via-indigo-700 to-slate-900 dark:from-indigo-700 dark:via-indigo-950 dark:to-slate-950 text-white p-6 shadow-xl shadow-indigo-500/20 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <UsFlagIcon />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                Tu cuenta en Dólares
              </p>
              <p className="text-[11px] text-indigo-200">
                Saldo disponible en billetera
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAudit((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-colors cursor-pointer shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Auditar</span>
          </button>
        </div>

        <div className="text-center space-y-1">
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-4xl font-black tracking-tight font-mono text-white">
              ${Number(liveUsdc ?? vault.balance_usdc).toFixed(2)}
            </span>
            <span className="text-sm font-extrabold text-emerald-300">
              USD
            </span>
          </div>
        </div>

        {/* 2 opciones circulares: Depositar y Retirar */}
        <div className="flex items-center justify-center gap-10 pt-1">
          <button
            type="button"
            onClick={() => onChangeSubView('deposit')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-emerald-500 transition-colors flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-bold text-indigo-100">Depositar</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeSubView('withdraw')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-white/25 transition-colors flex items-center justify-center">
              <ArrowDownToLine className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-bold text-indigo-100">Retirar</span>
          </button>
        </div>

        {showAudit && (
          <div className="rounded-2xl bg-slate-950/60 border border-white/15 p-3 text-[11px] space-y-2 text-indigo-100">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-white">
                Auditoría en Stellar {stellar?.network || 'TESTNET'}
              </p>
              <div className="flex items-center gap-2 font-mono font-bold">
                <span className="text-emerald-300">{liveXlm ?? stellar?.xlm_balance ?? '0.00'} XLM</span>
                <span className="text-cyan-300">• {liveUsdc ?? '0.00'} USDC</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono break-all text-[10px] text-indigo-200/80">
                {stellar?.public_key}
              </p>
              <button
                type="button"
                onClick={handleCopyKey}
                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-bold text-white shrink-0 cursor-pointer"
              >
                {copiedKey ? '¡Copiada!' : 'Copiar'}
              </button>
            </div>
            <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
              {Number(liveXlm ?? stellar?.xlm_balance ?? 0) <= 0 ? (
                <button
                  type="button"
                  disabled={fundingXlm}
                  onClick={handleFundNow}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold cursor-pointer"
                >
                  {fundingXlm ? 'Fondeando...' : 'Fondear 10,000 XLM'}
                </button>
              ) : !hasUsdcTrust ? (
                <button
                  type="button"
                  disabled={fundingXlm}
                  onClick={handleActivateTrustline}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 font-bold cursor-pointer"
                >
                  {fundingXlm ? 'Activando...' : 'Activar Trustline USDC'}
                </button>
              ) : (
                <span className="text-emerald-300 font-semibold">
                  ✓ Trustline USDC activa
                </span>
              )}
              <div className="flex items-center gap-3">
                {onRefreshTestnet && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onRefreshTestnet();
                      if (stellar?.public_key) {
                        const st = await fetchTestnetAccountStatus(stellar.public_key);
                        if (st.exists) {
                          setLiveXlm(st.xlmBalance);
                          setLiveUsdc(st.usdcBalance);
                          setHasUsdcTrust(st.hasUsdcTrustline);
                        }
                      }
                    }}
                    className="underline font-bold text-indigo-200 hover:text-white cursor-pointer"
                  >
                    ↻ Actualizar
                  </button>
                )}
                <a
                  href="https://faucet.circle.com"
                  target="_blank"
                  rel="noreferrer"
                  className="underline font-bold text-emerald-300 hover:text-emerald-200 shrink-0"
                >
                  Faucet USDC ↗
                </a>
                {stellar?.public_key && (
                  <a
                    href={`https://stellar.expert/explorer/testnet/account/${stellar.public_key}`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline font-bold text-cyan-300 hover:text-cyan-200 shrink-0"
                  >
                    Stellar Expert ↗
                  </a>
                )}
              </div>
            </div>
            {trustError && (
              <p className="text-[10px] text-amber-300 font-semibold">{trustError}</p>
            )}
          </div>
        )}
      </div>

      {/* Bloque 2: Ahorro pendiente a depositar (verde esmeralda) */}
      <div className="rounded-3xl bg-gradient-to-b from-emerald-600 via-emerald-700 to-slate-900 dark:from-emerald-600 dark:via-emerald-900 dark:to-slate-950 text-white p-6 shadow-xl shadow-emerald-500/20 space-y-5">
        <div className="text-center space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
            Ahorro pendiente a depositar
          </p>
          <p className="text-4xl font-black tracking-tight font-mono text-white">
            S/ {Number(piggybank.pending_pen).toFixed(2)}
          </p>
          <p className="text-xs text-emerald-100/90">
            De tus últimos {piggybank.consumos_count} consumos y reglas activas
          </p>
        </div>

        {/* Solo 2 opciones circulares: Abonar y Reglas */}
        <div className="flex items-center justify-center gap-10 pt-1">
          <button
            type="button"
            onClick={() => onChangeSubView('abonar')}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-indigo-500 transition-colors flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-bold text-emerald-100">Abonar</span>
          </button>

          <button
            type="button"
            onClick={onGoToRules}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-white/15 group-hover:bg-white/25 transition-colors flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-bold text-emerald-100">Reglas</span>
          </button>
        </div>
      </div>

      {/* Simulador de correo bancario BCP / Interbank / BBVA / Yape */}
      {showSimulator && (
        <form
          onSubmit={handleSimulate}
          className="rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/35 p-4 space-y-3 shadow-sm animate-fade-in"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Mail className="w-4 h-4" />
            <span>Pega una notificación de BCP, Interbank, BBVA o Yape</span>
          </div>
          <textarea
            rows={2}
            value={rawEmail}
            onChange={(e) => setRawEmail(e.target.value)}
            className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
          />
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_EMAILS.map((sample, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRawEmail(sample)}
                className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 cursor-pointer"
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
      <div className="rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Consumos de esta quincena ({piggybank.consumptions.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowSimulator((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Simular consumo</span>
          </button>
        </div>

        {piggybank.consumptions.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Acabas de depositar tu ahorro. Tus nuevos consumos aparecerán aquí.
          </p>
        ) : (
          <div className="space-y-2">
            {piggybank.consumptions.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800/80"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                      {c.bank}
                    </span>
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{c.merchant}</p>
                    {c.is_guilty_pleasure && (
                      <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" title="Impuesto al gustito" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Consumo: S/ {Number(c.amount_pen).toFixed(2)} • Redondeo S/ {Number(c.rounding_pen).toFixed(2)}
                    {c.guilty_tax_pen > 0 ? ` + Gustito S/ ${Number(c.guilty_tax_pen).toFixed(2)}` : ''}
                  </p>
                </div>
                <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
                  +S/ {Number(c.total_saved_pen).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <PinConfirmModal
        isOpen={showTrustPinModal}
        actionLabel="Activar Trustline USDC Testnet"
        onConfirm={(_sig, seed) => executeActivateTrustline(seed)}
        onClose={() => setShowTrustPinModal(false)}
      />
    </div>
  );
}
