import React, { useState } from 'react';
import {
  Coins,
  Flame,
  CalendarClock,
  ChevronRight,
  X,
  CheckCircle2,
} from 'lucide-react';

export function RulesModal({ isOpen, rules, onSaveRules, onClose }) {
  const [form, setForm] = useState(rules);
  const [activeRow, setActiveRow] = useState(null); // 'rounding' | 'guilty' | 'fixed' | null
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  if (!isOpen) return null;

  const updateAndSave = async (next) => {
    setForm(next);
    setSaving(true);
    setSavedMsg(false);
    try {
      await onSaveRules(next);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 1600);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del modal */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              Reglas de ahorro
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toca una regla para configurarla.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {savedMsg && (
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Guardado
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 hover:text-slate-900 cursor-pointer"
              aria-label="Cerrar reglas"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lista de reglas estilo captura 3 */}
        <div className="space-y-2.5">
          {/* Opción 1: Redondeo */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveRow(activeRow === 'rounding' ? null : 'rounding')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Coins className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Redondeo</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Redondea al alza el importe de tus pagos
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 pl-2">
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  {form.rounding_enabled ? `S/ ${form.rounding_step_pen}` : 'Off'}
                </span>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    activeRow === 'rounding' ? 'rotate-90' : ''
                  }`}
                />
              </div>
            </button>

            {activeRow === 'rounding' && (
              <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Activar redondeo diario
                  </span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => updateAndSave({ ...form, rounding_enabled: !form.rounding_enabled })}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      form.rounding_enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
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
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 5].map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => updateAndSave({ ...form, rounding_step_pen: step })}
                        className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          form.rounding_step_pen === step
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        S/ {step}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Opción 2: Impuesto al gustito */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveRow(activeRow === 'guilty' ? null : 'guilty')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Impuesto al gustito
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Cargo extra por delivery, café o snacks
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 pl-2">
                <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  {form.guilty_tax_enabled ? `+S/ ${form.guilty_tax_pen}` : 'Off'}
                </span>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    activeRow === 'guilty' ? 'rotate-90' : ''
                  }`}
                />
              </div>
            </button>

            {activeRow === 'guilty' && (
              <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Activar impuesto al gustito
                  </span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => updateAndSave({ ...form, guilty_tax_enabled: !form.guilty_tax_enabled })}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      form.guilty_tax_enabled ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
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
                  <div className="grid grid-cols-2 gap-2">
                    {[3, 5].map((tax) => (
                      <button
                        key={tax}
                        type="button"
                        onClick={() => updateAndSave({ ...form, guilty_tax_pen: tax })}
                        className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          Number(form.guilty_tax_pen) === tax
                            ? 'bg-amber-500 border-amber-500 text-white'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        +S/ {tax}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Opción 3: Aporte fijo quincenal */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveRow(activeRow === 'fixed' ? null : 'fixed')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Aporte fijo quincenal
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Se suma automáticamente cada 15 y 30
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 pl-2">
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  {form.fixed_biweekly_enabled ? `S/ ${form.fixed_biweekly_pen}` : 'Off'}
                </span>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    activeRow === 'fixed' ? 'rotate-90' : ''
                  }`}
                />
              </div>
            </button>

            {activeRow === 'fixed' && (
              <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Activar aporte quincenal
                  </span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      updateAndSave({ ...form, fixed_biweekly_enabled: !form.fixed_biweekly_enabled })
                    }
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      form.fixed_biweekly_enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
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
                  <div className="grid grid-cols-3 gap-2">
                    {[10, 20, 50].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => updateAndSave({ ...form, fixed_biweekly_pen: amt })}
                        className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          Number(form.fixed_biweekly_pen) === amt
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        S/ {amt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
