import React from 'react';
import {
  Plus,
  ArrowDownToLine,
  SlidersHorizontal,
  Target,
  Settings,
  ChevronRight,
  History,
} from 'lucide-react';

export function MenuScreen({
  history = [],
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAbonar,
  onOpenRules,
  onOpenMetas,
  onOpenSettings,
}) {
  const items = [
    {
      label: 'Depositar en Cuenta en Dólares',
      desc: 'Transferencia, tarjeta, Yape, PayPal, AirTM...',
      icon: Plus,
      color: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
      onClick: onOpenDeposit,
    },
    {
      label: 'Abonar ahorro pendiente',
      desc: 'Liquida tus soles acumulados por QR',
      icon: Plus,
      color: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
      onClick: onOpenAbonar,
    },
    {
      label: 'Retirar a tu banco Perú',
      desc: 'Envía USD a tu cuenta Yape / Plin o CCI',
      icon: ArrowDownToLine,
      color: 'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400',
      onClick: onOpenWithdraw,
    },
    {
      label: 'Reglas de ahorro',
      desc: 'Redondeo, impuesto al gustito y aporte fijo',
      icon: SlidersHorizontal,
      color: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
      onClick: onOpenRules,
    },
    {
      label: 'Mis Metas',
      desc: 'Laptop, universidad, auto, casa o viaje',
      icon: Target,
      color: 'bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400',
      onClick: onOpenMetas,
    },
    {
      label: 'Configuración',
      desc: 'Mi perfil, mis datos, tema y cerrar sesión',
      icon: Settings,
      color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
      onClick: onOpenSettings,
    },
  ];

  return (
    <div className="space-y-4 pb-28">
      <div>
        <h2 className="text-lg font-black text-slate-900 dark:text-white">Menú</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Accesos rápidos y movimientos de FinCapital.
        </p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.desc}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            </button>
          );
        })}
      </div>

      {history.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            <span>Últimos movimientos</span>
          </h3>
          {history.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800/80 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  {item.type === 'sweep_deposit' ? 'Abono a Cuenta USD' : 'Retiro a Banco Perú'}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  ref: {item.tx_hash.slice(0, 12)}...
                </p>
              </div>
              <div className="text-right font-mono">
                <p className={item.type === 'sweep_deposit' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-amber-600 dark:text-amber-300 font-bold'}>
                  {item.type === 'sweep_deposit' ? '+' : '-'}${Number(item.amount_usdc).toFixed(2)} USD
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  S/ {Number(item.amount_pen).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
