import React, { useState, useEffect } from 'react';
import {
  QrCode,
  ArrowDownToLine,
  Fingerprint,
  CheckCircle2,
  Sparkles,
  Landmark,
  ArrowLeft,
  Smartphone,
  Globe,
  Wallet,
  Banknote,
  ChevronRight,
} from 'lucide-react';
import { PinConfirmModal } from './PinConfirmModal';
import { sendStellarTestnetPayment } from '../../lib/stellarClient';

const WITHDRAW_METHODS = [
  {
    id: 'bank',
    group: 'main',
    label: 'A cuenta bancaria (CCI)',
    subtitle: 'A tu nombre o de un tercero',
    placeholder: 'Ej. 00219100456789012345 (20 dígitos)',
    inputLabel: 'Número de CCI Interbancario',
    icon: Landmark,
    color: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'yape',
    group: 'main',
    label: 'Yape / Plin',
    subtitle: 'Dinero móvil al instante en Perú',
    placeholder: 'Ej. 987 654 321 (número Yape o Plin)',
    inputLabel: 'Número de celular Yape / Plin',
    icon: Smartphone,
    color: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    id: 'stellar',
    group: 'main',
    label: 'Stellar (USDC)',
    subtitle: 'Usando Stellar Blockchain (dirección G...)',
    placeholder: 'Ej. GABC...XYZ (56 caracteres)',
    inputLabel: 'Dirección pública Stellar (G...)',
    icon: Globe,
    color: 'bg-slate-900 dark:bg-slate-700 text-white',
  },
  {
    id: 'wallet',
    group: 'main',
    label: 'Otra Wallet (Polygon / Tron)',
    subtitle: 'USDC / USDT hacia billetera externa',
    placeholder: 'Ej. 0x... (Polygon) o T... (Tron)',
    inputLabel: 'Dirección de Wallet destino',
    icon: Wallet,
    color: 'bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400',
  },
  {
    id: 'cash',
    group: 'cash',
    label: 'En efectivo (MoneyGram)',
    subtitle: 'En cualquier agencia autorizada',
    placeholder: 'Ej. DNI y ciudad de retiro',
    inputLabel: 'Documento y ciudad',
    icon: Banknote,
    color: 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400',
  },
];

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
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [stellarAsset, setStellarAsset] = useState('USDC'); // 'USDC' | 'XLM'
  const [withdrawAmount, setWithdrawAmount] = useState('10.00');
  const [destinationAccount, setDestinationAccount] = useState('');
  const [loadingWithdraw, setLoadingWithdraw] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [txExplorerUrl, setTxExplorerUrl] = useState('');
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
      .catch(() => {});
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
      setErrorMsg(`Ingresa un destino válido para ${selectedMethod?.label}.`);
      return;
    }
    setPinModalAction('withdraw');
  };

  const executeWithdrawWithSig = async (sig, secretSeed) => {
    setLoadingWithdraw(true);
    setTxExplorerUrl('');
    try {
      if (selectedMethod?.id === 'stellar') {
        if (!secretSeed) {
          throw new Error('Ingresa tu PIN para firmar la transacción en Stellar Testnet.');
        }
        const sent = await sendStellarTestnetPayment({
          secretSeed,
          destinationPublicKey: destinationAccount.trim(),
          amount: Number(withdrawAmount),
          assetType: stellarAsset,
        });
        setTxExplorerUrl(sent.explorerTxUrl);
        setStatusMsg(
          `¡Transferencia real enviada en Stellar Testnet! ${Number(withdrawAmount).toFixed(2)} ${stellarAsset} enviados.`
        );
        setPinModalAction(null);
        setSelectedMethod(null);
        setDestinationAccount('');
        return;
      }

      const res = await onWithdraw({
        amount_usdc: Number(withdrawAmount),
        destination_type: selectedMethod?.label || 'Retiro',
        destination_account: destinationAccount.trim(),
        passkey_signature: sig,
      });
      setStatusMsg(
        `Retiro firmado en Testnet: $${Number(withdrawAmount).toFixed(2)} USD (~S/ ${Number(res.estimatedPen).toFixed(2)}) vía ${selectedMethod?.label}.`
      );
      setPinModalAction(null);
      setSelectedMethod(null);
      setDestinationAccount('');
    } catch (err) {
      setErrorMsg(err.message);
      setPinModalAction(null);
    } finally {
      setLoadingWithdraw(false);
    }
  };

  const mainMethods = WITHDRAW_METHODS.filter((m) => m.group === 'main');
  const cashMethods = WITHDRAW_METHODS.filter((m) => m.group === 'cash');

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
              onClick={selectedMethod ? () => setSelectedMethod(null) : onBack}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer shadow-xs"
              aria-label="Volver"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            {mode === 'sweep' && (
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Abonar ahorro pendiente
              </h2>
            )}
          </div>
        )}

        {statusMsg && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 p-3.5 space-y-1.5 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{statusMsg}</span>
            </div>
            {txExplorerUrl && (
              <a
                href={txExplorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-block underline font-bold text-indigo-600 dark:text-cyan-300 pl-6"
              >
                Ver transacción real en Stellar Expert ↗
              </a>
            )}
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

        {/* Bloque 2: Retirar USD estilo lista Meru */}
        {(mode === 'both' || mode === 'withdraw') && (
          <>
            {!selectedMethod ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                    ¿Cómo quieres retirar tu dinero?
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Elige el método que mejor se adapte a ti
                  </p>
                </div>

                {/* Métodos disponibles */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                    Métodos disponibles
                  </p>
                  <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
                    {mainMethods.map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setErrorMsg('');
                            setStatusMsg('');
                            setDestinationAccount('');
                            setSelectedMethod(m);
                          }}
                          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${m.color}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {m.label}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {m.subtitle}
                              </p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* En efectivo */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                    En efectivo
                  </p>
                  <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    {cashMethods.map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setErrorMsg('');
                            setStatusMsg('');
                            setDestinationAccount('');
                            setSelectedMethod(m);
                          }}
                          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${m.color}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {m.label}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {m.subtitle}
                              </p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleWithdrawSubmit}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Retiro seleccionado
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {selectedMethod.label}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedMethod.subtitle}
                  </p>
                </div>

                {selectedMethod.id === 'stellar' && (
                  <div className="grid grid-cols-2 gap-2">
                    {['USDC', 'XLM'].map((asset) => (
                      <button
                        key={asset}
                        type="button"
                        onClick={() => setStellarAsset(asset)}
                        className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          stellarAsset === asset
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Enviar {asset} Testnet
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {selectedMethod.inputLabel}
                  </label>
                  <input
                    type="text"
                    value={destinationAccount}
                    onChange={(e) => setDestinationAccount(e.target.value)}
                    placeholder={selectedMethod.placeholder}
                    className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-3 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Monto a retirar
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max={vault.balance_usdc}
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-3 text-base font-mono font-bold text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      USD
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Disponible en billetera: ${Number(vault.balance_usdc).toFixed(2)} USD</span>
                </p>

                <button
                  type="submit"
                  disabled={loadingWithdraw || Number(vault.balance_usdc) <= 0}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ArrowDownToLine className="w-4 h-4 shrink-0" />
                  <span>{loadingWithdraw ? 'Retirando...' : 'Retirar ahora'}</span>
                </button>
              </form>
            )}
          </>
        )}
      </div>

      <PinConfirmModal
        isOpen={Boolean(pinModalAction)}
        actionLabel={
          pinModalAction === 'sweep'
            ? `Abonar S/ ${quote?.payable_amount_pen?.toFixed(2) || ''}`
            : selectedMethod?.id === 'stellar'
              ? `Enviar ${Number(withdrawAmount).toFixed(2)} ${stellarAsset} (Testnet)`
              : `Retirar $${Number(withdrawAmount).toFixed(2)} USD`
        }
        onConfirm={(sig, secretSeed) =>
          pinModalAction === 'sweep'
            ? executeSweepWithSig(sig)
            : executeWithdrawWithSig(sig, secretSeed)
        }
        onClose={() => setPinModalAction(null)}
      />
    </div>
  );
}
