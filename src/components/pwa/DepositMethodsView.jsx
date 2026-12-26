import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Landmark,
  CreditCard,
  Coins,
  Smartphone,
  Globe,
  CheckCircle2,
} from 'lucide-react';

const DEPOSIT_METHODS = [
  {
    id: 'bank',
    title: 'Transferencia bancaria',
    subtitle: 'Desde tu cuenta bancaria',
    icon: Landmark,
    color: 'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400',
  },
  {
    id: 'card',
    title: 'Tarjeta de Crédito/Débito',
    subtitle: 'Visa o Mastercard',
    icon: CreditCard,
    color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  },
  {
    id: 'usdc',
    title: 'Comprando USD',
    subtitle: 'Con tarjeta, Revolut, Bancos de USA, Europa (SEPA) y +20 métodos',
    icon: Coins,
    color: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'yape',
    title: 'Yape / Plin',
    subtitle: 'Recibe depósitos al instante en soles',
    icon: Smartphone,
    color: 'bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400',
  },
  {
    id: 'paypal',
    title: 'PayPal',
    subtitle: 'Desde tu cuenta PayPal',
    icon: Globe,
    color: 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'airtm',
    title: 'AirTM',
    subtitle: 'Desde tu cuenta AirTM',
    icon: Globe,
    color: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'deel',
    title: 'Deel',
    subtitle: 'Desde tu cuenta Deel',
    icon: Globe,
    color: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  },
];

export function DepositMethodsView({ onBack }) {
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState('50.00');
  const [doneMsg, setDoneMsg] = useState('');

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    setDoneMsg(`Solicitud de depósito por $${Number(amount).toFixed(2)} USD vía ${selected.title} generada.`);
    setSelected(null);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white overflow-y-auto animate-slide-in-right">
      <div className="max-w-md mx-auto px-4 pt-5 pb-10 space-y-4">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={selected ? () => setSelected(null) : onBack}
          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer shadow-xs"
          aria-label="Volver"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
          ¿Cómo quieres agregar dinero a tu cuenta?
        </h2>
      </div>

      {doneMsg && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 p-3.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{doneMsg}</span>
        </div>
      )}

      {!selected ? (
        <div className="space-y-2.5">
          {DEPOSIT_METHODS.map((method) => {
            const Icon = method.icon;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => {
                  setDoneMsg('');
                  setSelected(method);
                }}
                className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 p-4 flex items-center justify-between text-left shadow-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${method.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {method.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                      {method.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
              </button>
            );
          })}
        </div>
      ) : (
        <form
          onSubmit={handleConfirm}
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Método seleccionado
            </span>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {selected.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{selected.subtitle}</p>
          </div>

          <div className="relative">
            <input
              type="number"
              step="0.01"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-3 text-base font-mono font-bold text-slate-900 dark:text-white"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              USD
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-extrabold cursor-pointer"
          >
            Continuar con {selected.title}
          </button>
        </form>
      )}
      </div>
    </div>
  );
}
