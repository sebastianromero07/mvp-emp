import React, { useState } from 'react';
import { QrCode, ArrowDownToLine, Fingerprint, CheckCircle2, Sparkles, Landmark } from 'lucide-react';
import { signStellarActionWithPasskey } from '../../lib/stellarClient';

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

export function SweepWithdrawScreen({ dashboard, onCreateQuote, onConfirmSweep, onWithdraw }) {
  const [quote, setQuote] = useState(null);
  const [loadingSweep, setLoadingSweep] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('10.00');
  const [destinationAccount, setDestinationAccount] = useState('987654321');
  const [destinationType, setDestinationType] = useState('Yape / Plin');
  const [loadingWithdraw, setLoadingWithdraw] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { piggybank, vault, history } = dashboard;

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
    setLoadingSweep(true);
    try {
      const sig = await signStellarActionWithPasskey(`sweep:${quote.reference_code}`);
      await onConfirmSweep(quote.reference_code, quote.payable_amount_pen, sig);
      setStatusMsg(
        `¡Barrido confirmado! Depositaste $${quote.estimated_usdc.toFixed(2)} USDC en tu bóveda DeFindex.`
      );
      setQuote(null);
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
    setLoadingWithdraw(true);
    try {
      const sig = await signStellarActionWithPasskey(`withdraw:${withdrawAmount}`);
      const res = await onWithdraw({
        amount_usdc: Number(withdrawAmount),
        destination_type: destinationType,
        destination_account: destinationAccount,
        passkey_signature: sig,
      });
      setStatusMsg(
        `Retiro enviado: $${Number(withdrawAmount).toFixed(2)} USDC (~S/ ${Number(res.estimatedPen).toFixed(2)}) a ${destinationType}.`
      );
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingWithdraw(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {statusMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center gap-2.5 text-xs text-emerald-800 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700 font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Bloque 1: Liquidar soles acumulados */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-white border border-indigo-200 p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              Barrido Quincenal
            </span>
            <h2 className="text-lg font-black text-slate-900">Liquidar soles acumulados</h2>
          </div>
          <QrCode className="w-6 h-6 text-indigo-600" />
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between">
          <span className="text-xs text-slate-500">Pendiente en alcancía</span>
          <span className="text-xl font-black font-mono text-slate-900">
            S/ {Number(piggybank.pending_pen).toFixed(2)}
          </span>
        </div>

        {!quote ? (
          <button
            type="button"
            disabled={loadingSweep || Number(piggybank.pending_pen) <= 0}
            onClick={handleGenerateSweep}
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-50"
          >
            <QrCode className="w-4 h-4" />
            <span>
              {loadingSweep ? 'Generando QR...' : 'Generar QR Yape / CCE con céntimos únicos'}
            </span>
          </button>
        ) : (
          <div className="rounded-2xl bg-slate-50 border border-indigo-200 p-4 space-y-3 text-center">
            <MiniQrMatrix seed={quote.reference_code} />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
                Paga exactamente este monto (céntimos únicos)
              </p>
              <p className="text-2xl font-black font-mono text-emerald-600">
                S/ {quote.payable_amount_pen.toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Recibirás ≈ <strong className="text-slate-900">${quote.estimated_usdc.toFixed(2)} USDC</strong> en DeFindex (Ref: {quote.reference_code})
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setQuote(null)}
                className="flex-1 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={loadingSweep}
                onClick={handleConfirmPayment}
                className="flex-[2] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4" />
                <span>{loadingSweep ? 'Confirmando...' : 'Confirmar pago y depositar'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bloque 2: Retirar USDC a cuenta bancaria peruana */}
      <form
        onSubmit={handleWithdrawSubmit}
        className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3.5 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Liquidez inmediata
            </span>
            <h3 className="text-base font-black text-slate-900">Retirar USDC a tu banco</h3>
          </div>
          <Landmark className="w-5 h-5 text-emerald-600" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={destinationType}
            onChange={(e) => setDestinationType(e.target.value)}
            className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-900"
          >
            <option value="Yape / Plin">Yape / Plin</option>
            <option value="CCI Interbancario">CCI Interbancario</option>
          </select>
          <input
            type="text"
            value={destinationAccount}
            onChange={(e) => setDestinationAccount(e.target.value)}
            placeholder="Celular o CCI"
            className="rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-900"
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
              className="w-full rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600">
              USDC
            </span>
          </div>
          <button
            type="submit"
            disabled={loadingWithdraw || Number(vault.balance_usdc) <= 0}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>{loadingWithdraw ? 'Retirando...' : 'Retirar'}</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Disponible en bóveda: ${Number(vault.balance_usdc).toFixed(2)} USDC</span>
        </p>
      </form>

      {/* Historial de operaciones */}
      {history && history.length > 0 && (
        <div className="rounded-3xl bg-white border border-slate-200 p-4 space-y-2.5 shadow-sm">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Últimos movimientos en Stellar
          </h4>
          {history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {item.type === 'sweep_deposit' ? 'Barrido → DeFindex' : 'Retiro a Banco Perú'}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  tx: {item.tx_hash.slice(0, 14)}...
                </p>
              </div>
              <div className="text-right font-mono">
                <p className={item.type === 'sweep_deposit' ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                  {item.type === 'sweep_deposit' ? '+' : '-'}${Number(item.amount_usdc).toFixed(2)} USDC
                </p>
                <p className="text-[10px] text-slate-500">S/ {Number(item.amount_pen).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
