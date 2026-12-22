import React, { useState } from 'react';
import { SlidersHorizontal, Flame, CalendarClock, Coins, CheckCircle2, ArrowLeft, LogOut } from 'lucide-react';

export function RulesScreen({ rules, onSaveRules, onBack, onLogout }) {
  const [form, setForm] = useState(rules);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const updateAndSave = async (next) => {
    setForm(next);
    setSaving(true);
    setSavedMsg(false);
    try {
      await onSaveRules(next);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer shadow-xs"
              aria-label="Volver"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Configuración de Reglas</span>
            </h2>
            <p className="text-xs text-slate-500">
              Tres interruptores simples para ahorrar en piloto automático.
            </p>
          </div>
        </div>
        {savedMsg && (
          <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Guardado
          </span>
        )}
      </div>

      {/* Regla 1: Redondeo diario */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Redondeo diario</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Redondea cada compra al múltiplo elegido</p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => updateAndSave({ ...form, rounding_enabled: !form.rounding_enabled })}
            className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
              form.rounding_enabled ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                form.rounding_enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {form.rounding_enabled && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[1, 2, 5].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => updateAndSave({ ...form, rounding_step_pen: step })}
                className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  form.rounding_step_pen === step
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                S/ {step}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Regla 2: Impuesto al gustito */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-500/20 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Impuesto al gustito</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Cargo extra por delivery, café o snacks</p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => updateAndSave({ ...form, guilty_tax_enabled: !form.guilty_tax_enabled })}
            className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
              form.guilty_tax_enabled ? 'bg-amber-500' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                form.guilty_tax_enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {form.guilty_tax_enabled && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            {[3, 5].map((tax) => (
              <button
                key={tax}
                type="button"
                onClick={() => updateAndSave({ ...form, guilty_tax_pen: tax })}
                className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  Number(form.guilty_tax_pen) === tax
                    ? 'bg-amber-50 border-amber-500 text-amber-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                +S/ {tax} por gustito
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Regla 3: Aporte fijo quincenal */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Aporte fijo quincenal</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Se suma automáticamente cada 15 y 30</p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              updateAndSave({ ...form, fixed_biweekly_enabled: !form.fixed_biweekly_enabled })
            }
            className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
              form.fixed_biweekly_enabled ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                form.fixed_biweekly_enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {form.fixed_biweekly_enabled && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[10, 20, 50].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => updateAndSave({ ...form, fixed_biweekly_pen: amt })}
                className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  Number(form.fixed_biweekly_pen) === amt
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                S/ {amt} / quincena
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cerrar sesión al final de Configuración */}
      {onLogout && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-3 px-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión / Cambiar cuenta</span>
          </button>
        </div>
      )}
    </div>
  );
}
