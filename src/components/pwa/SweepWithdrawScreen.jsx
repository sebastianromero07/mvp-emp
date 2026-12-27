import React, { useState, useEffect } from 'react';
import {
  QrCode,
  ArrowDownToLine,
  Fingerprint,
  CheckCircle2,
  Sparkles,
  Landmark,
  ArrowLeft,
} from 'lucide-react';
import { PinConfirmModal } from './PinConfirmModal';

function MiniQrMatrix({ seed }) {
  const cells = [];
  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      const code = seed.charCodeAt((r * 9 + c) % seed.length) || 7;
      const on = corner || (code + r * 3 + c * 5) % 2 === 0;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={c * 10 + 5}
          y={r * 10 + 5}
          width="8"
          height="8"
          rx="1.5"
          fill={on ? '#0F172A' : '#FFFFFF'}
        />
      );
    }
  }
  return (
    <svg viewBox="0 0 100 100" className="w-36 h-36 bg-white border border-slate-200 p-2 rounded-2xl mx-auto shadow-md">
      {cells}
    </svg>
  );
}

export function SweepWithdrawScreen({
  dashboard,
  onCreateQuote,
  onConfirmSweep,
  onWithdraw,
  mode = 'both', // 'sweep' | 'withdraw' | 'both'
  onBack,
}) {
  const [quote, setQuote] = useState(null);
  const [loadingSweep, setLoadingSweep] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('10.00');
  const [destinationAccount, setDestinationAccount] = useState('');
  const [destinationType, setDestinationType] = useState('Yape / Plin');
  const [loadingWithdraw, setLoadingWithdraw] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [liveUsdPen, setLiveUsdPen] = useState(3.75);
  const [pinModalAction, setPinModalAction] = useState(null); // null | 'sweep' | 'withdraw'

  useEffect(() => {
    let active = true;
    fetch('https://open.er-api.com/v6/latest/USD')
      .then((r) => r.json())
      .then((json) => {
        const pen = json?.rates?.PEN;
        if (active && typeof pen === 'number' && pen > 2 && pen < 6) {
          setLiveUsdPen(Number(pen.toFixed(2)));
        }
      })
      .catch(() => {
        // Mantiene fallback 3.75 si no hay red
      });
    return () => {
      active = false;
    };
  }, []);

  const { piggybank, vault } = dashboard;

  const handleGenerateSweep = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setLoadingSweep(true);
    try {
      const q = await onCreateQuote();
      setQuote(q);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingSweep(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!quote) return;
    setErrorMsg('');
    setPinModalAction('sweep');
  };

  const executeSweepWithSig = async (sig) => {
    if (!quote) return;
    setLoadingSweep(true);
    try {
      await onConfirmSweep(quote.reference_code, quote.payable_amount_pen, sig);
      setStatusMsg(
        `¡Abono confirmado en Testnet! Sumaste $${(quote.payable_amount_pen / liveUsdPen).toFixed(2)} USD a tu cuenta en Dólares.`
      );
      setQuote(null);
      setPinModalAction(null);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingSweep(false);
    }
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    if (!destinationAccount.trim() || destinationAccount.trim().length < 6) {
      setErrorMsg(
        destinationType === 'CCI Interbancario'
          ? 'Ingresa un número de CCI válido (ej. 00219100456789012345).'
          : 'Ingresa un número de celular Yape/Plin válido.'
      );
      return;
    }
    setPinModalAction('withdraw');
  };

  const executeWithdrawWithSig = async (sig) => {
    setLoadingWithdraw(true);
    try {
      const res = await onWithdraw({
        amount_usdc: Number(withdrawAmount),
        destination_type: destinationType,
        destination_account: destinationAccount.trim(),
        passkey_signature: sig,
      });
      setStatusMsg(
        `Retiro firmado en Testnet: $${Number(withdrawAmount).toFixed(2)} USD (~S/ ${Number(res.estimatedPen).toFixed(2)}) a ${destinationType}.`
      );
      setPinModalAction(null);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingWithdraw(false);
    }
  };

  return (
    <div
      className={
        onBack
          ? 'fixed inset-0 z-40 bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white overflow-y-auto animate-slide-in-right'
          : 'space-y-4 pb-28 animate-fade-in'
      }
    >
      <div className={onBack ? 'max-w-md mx-auto px-4 pt-5 pb-10 space-y-4' : 'space-y-4'}>
      {onBack && (
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer shadow-xs"
            aria-label="Volver"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            {mode === 'sweep' ? 'Abonar ahorro pendiente' : mode === 'withdraw' ? 'Retirar a tu banco' : 'Movimientos'}
          </h2>
        </div>
      )}

      {statusMsg && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 p-3.5 flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 p-3.5 text-xs text-rose-700 dark:text-rose-300 font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Bloque 1: Barrido Quincenal / Abonar */}
      {(mode === 'both' || mode === 'sweep') && (
        <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-white dark:from-indigo-950/90 dark:via-slate-900 dark:to-slate-900 border border-indigo-200 dark:border-indigo-500/35 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Barrido Quincenal
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Liquidar soles acumulados
              </h2>
            </div>
            <QrCode className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-center">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              S/ {Number(piggybank.pending_pen).toFixed(2)}
            </span>
          </div>

          {!quote ? (
            <button
              type="button"
              disabled={loadingSweep || Number(piggybank.pending_pen) <= 0}
              onClick={handleGenerateSweep}
              className="w-full py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-50"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">
                {loadingSweep ? 'Generando QR...' : 'Generar QR Yape / CCE'}
              </span>
            </button>
          ) : (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-indigo-200 dark:border-indigo-500/40 p-4 space-y-3 text-center">
              <MiniQrMatrix seed={quote.reference_code} />
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
                  Paga exactamente este monto
                </p>
                <p className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                  S/ {quote.payable_amount_pen.toFixed(2)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Recibirás ≈{' '}
                  <strong className="text-slate-900 dark:text-white">
                    ${(quote.payable_amount_pen / liveUsdPen).toFixed(2)} USD
                  </strong>
                </p>
                <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  Tipo de cambio: 1 USD = S/ {liveUsdPen.toFixed(2)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setQuote(null)}
                  className="flex-1 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={loadingSweep}
                  onClick={handleConfirmPayment}
                  className="flex-[2] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Fingerprint className="w-4 h-4 shrink-0" />
                  <span>{loadingSweep ? 'Confirmando...' : 'Confirmar pago y depositar'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bloque 2: Retirar USD a cuenta bancaria peruana */}
      {(mode === 'both' || mode === 'withdraw') && (
        <form
          onSubmit={handleWithdrawSubmit}
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Liquidez inmediata
              </span>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Retirar USD a tu banco
              </h3>
            </div>
            <Landmark className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          </div>

          <div className="space-y-2.5">
            <select
              value={destinationType}
              onChange={(e) => {
                setDestinationType(e.target.value);
                setDestinationAccount('');
              }}
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-3 text-xs font-semibold text-slate-900 dark:text-white"
            >
              <option value="Yape / Plin">Yape / Plin</option>
              <option value="CCI Interbancario">CCI Interbancario</option>
            </select>

            <input
              type="text"
              inputMode="numeric"
              value={destinationAccount}
              onChange={(e) => setDestinationAccount(e.target.value)}
              placeholder={
                destinationType === 'CCI Interbancario'
                  ? 'Ej. 00219100456789012345 (20 dígitos)'
                  : 'Ej. 987 654 321 (número Yape o Plin)'
              }
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-3 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="number"
                step="0.01"
                min="1"
                max={vault.balance_usdc}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 dark:text-white"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                USD
              </span>
            </div>
            <button
              type="submit"
              disabled={loadingWithdraw || Number(vault.balance_usdc) <= 0}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <ArrowDownToLine className="w-4 h-4 shrink-0" />
              <span>{loadingWithdraw ? 'Retirando...' : 'Retirar'}</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Disponible en billetera: ${Number(vault.balance_usdc).toFixed(2)} USD</span>
          </p>
        </form>
      )}
      </div>

      <PinConfirmModal
        isOpen={Boolean(pinModalAction)}
        actionLabel={
          pinModalAction === 'sweep'
            ? `Abonar S/ ${quote?.payable_amount_pen?.toFixed(2) || ''}`
            : `Retirar $${Number(withdrawAmount).toFixed(2)} USD`
        }
        onConfirm={(sig) =>
          pinModalAction === 'sweep' ? executeSweepWithSig(sig) : executeWithdrawWithSig(sig)
        }
        onClose={() => setPinModalAction(null)}
      />
    </div>
  );
}
