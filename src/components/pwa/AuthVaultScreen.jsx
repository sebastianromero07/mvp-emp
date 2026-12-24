import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  QrCode,
  ShieldCheck,
  Target,
  Flame,
  X,
} from 'lucide-react';
import { FinCapitalLogo } from './FinCapitalLogo';

const SLIDES = [
  {
    id: 'brand',
    title: 'FinCapital',
    subtitle: 'Tu cuenta en dólares y ahorro automático desde Perú',
    type: 'brand',
  },
  {
    id: 'rounding',
    title: 'REDONDEA Y AHORRA SIN DARTE CUENTA',
    subtitle:
      'Cada consumo en Yape, BCP, BBVA o Interbank suma soles automáticamente a tu ahorro con tus propias reglas',
    type: 'rounding',
  },
  {
    id: 'usd',
    title: 'AHORRA EN DÓLARES DIGITALES',
    subtitle:
      'Protege tu dinero en una cuenta en USD y audita tu saldo cuando quieras con total transparencia',
    type: 'usd',
  },
  {
    id: 'goals',
    title: 'METAS VISUALES A TU MEDIDA',
    subtitle:
      'Separa dinero para tu laptop, universidad, auto, casa o viaje con seguimiento en tiempo real',
    type: 'goals',
  },
  {
    id: 'qr',
    title: 'ABONA CON QR Y RETIRA AL INSTANTE',
    subtitle:
      'Liquida tus soles por Yape o CCE y retira tus dólares directo a tu banco peruano',
    type: 'qr',
  },
];

export function AuthVaultScreen({ onRegistered }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [authMode, setAuthMode] = useState(null); // null | 'signin' | 'signup'
  const [name, setName] = useState('Sebastian');
  const [email, setEmail] = useState('sebastian@fincapital.pe');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-avance suave mientras no esté abierto el modal de ingreso
  useEffect(() => {
    if (authMode) return undefined;
    const id = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(id);
  }, [authMode]);

  const slide = SLIDES[slideIndex];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo válido para continuar.');
      return;
    }
    setLoading(true);
    try {
      const cleanName = (name || email.split('@')[0]).trim();
      const credId = `fc_${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Date.now().toString(36)}`;
      await onRegistered(email.trim().toLowerCase(), credId);
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between px-5 pt-4 pb-6 max-w-md mx-auto select-none">
      {/* Barra superior estilo Meru: progreso segmentado + ayuda */}
      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-1.5">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIndex(idx)}
              aria-label={`Ir al paso ${idx + 1}`}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                idx <= slideIndex ? 'bg-slate-900' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 cursor-pointer"
            aria-label="Anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => (prev + 1) % SLIDES.length)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 cursor-pointer"
            aria-label="Siguiente"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Contenido central del slide */}
      <div
        className="my-auto py-4 flex flex-col items-center text-center space-y-6"
        onClick={() => setSlideIndex((prev) => (prev + 1) % SLIDES.length)}
      >
        {slide.type === 'brand' ? (
          <div className="space-y-4 py-10 flex flex-col items-center">
            <FinCapitalLogo className="w-20 h-20 rounded-3xl shadow-lg" />
            <h1 className="text-4xl font-black tracking-tight text-slate-900">
              {slide.title}
            </h1>
            <p className="text-sm text-slate-600 max-w-xs leading-relaxed">
              {slide.subtitle}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2.5 max-w-xs">
              <h2 className="text-2xl font-black tracking-tight text-slate-900 leading-tight uppercase">
                {slide.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {slide.subtitle}
              </p>
            </div>

            {/* Ilustración / Tarjeta visual del slide */}
            <div className="w-full max-w-xs">
              {slide.type === 'rounding' && (
                <div className="rounded-3xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 shadow-lg text-left">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-100 shadow-xs">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700">
                        Yape
                      </span>
                      <p className="text-xs font-bold text-slate-900 mt-1 flex items-center gap-1">
                        Starbucks Jockey <Flame className="w-3.5 h-3.5 text-amber-500" />
                      </p>
                      <p className="text-[10px] text-slate-500">Consumo S/ 14.20</p>
                    </div>
                    <span className="text-sm font-black font-mono text-emerald-600">
                      +S/ 4.80
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-100 shadow-xs">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        BCP
                      </span>
                      <p className="text-xs font-bold text-slate-900 mt-1">Rappi Delivery</p>
                      <p className="text-[10px] text-slate-500">Consumo S/ 27.40</p>
                    </div>
                    <span className="text-sm font-black font-mono text-emerald-600">
                      +S/ 3.60
                    </span>
                  </div>
                </div>
              )}

              {slide.type === 'usd' && (
                <div className="rounded-3xl bg-gradient-to-b from-indigo-600 via-indigo-700 to-slate-900 text-white p-6 shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                      Tu cuenta en Dólares
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15">
                      <ShieldCheck className="w-3 h-3 text-emerald-300" /> Auditar
                    </span>
                  </div>
                  <p className="text-4xl font-black font-mono">
                    $42.15 <span className="text-sm text-emerald-300">USD</span>
                  </p>
                  <p className="text-[11px] text-indigo-200">
                    Respaldo 1:1 en dólares digitales
                  </p>
                </div>
              )}

              {slide.type === 'goals' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-left space-y-2 shadow-sm">
                    <Target className="w-5 h-5 text-indigo-600" />
                    <p className="text-xs font-black text-slate-900">Comprar Laptop</p>
                    <p className="text-sm font-mono font-black text-indigo-600">S/ 1,450</p>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full w-1/3 bg-indigo-600 rounded-full" />
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-left space-y-2 shadow-sm">
                    <Target className="w-5 h-5 text-emerald-600" />
                    <p className="text-xs font-black text-slate-900">Viaje Soñado</p>
                    <p className="text-sm font-mono font-black text-emerald-600">S/ 2,100</p>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full w-2/5 bg-emerald-500 rounded-full" />
                    </div>
                  </div>
                </div>
              )}

              {slide.type === 'qr' && (
                <div className="rounded-3xl bg-gradient-to-b from-emerald-600 via-emerald-700 to-slate-900 text-white p-6 shadow-xl flex flex-col items-center space-y-2.5">
                  <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-2xl font-black font-mono">S/ 30.50</p>
                  <p className="text-[11px] text-emerald-100">
                    Abona con Yape / CCE y retira directo a tu banco
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Botones inferiores estilo Meru: Iniciar sesión | Crear cuenta */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={() => setAuthMode('signin')}
          className="py-3.5 px-4 rounded-full bg-white border border-slate-200 shadow-sm hover:bg-slate-50 text-slate-900 font-bold text-sm transition-colors cursor-pointer"
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          onClick={() => setAuthMode('signup')}
          className="py-3.5 px-4 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span>Crear cuenta</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Modal simple para ingresar nombre y correo */}
      {authMode && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in"
          onClick={() => setAuthMode(null)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FinCapitalLogo className="w-9 h-9" />
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {authMode === 'signin' ? 'Iniciar sesión' : 'Crear cuenta en FinCapital'}
                  </h3>
                  <p className="text-xs text-slate-500">Ingresa tus datos para continuar</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthMode(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tu nombre
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sebastian"
                  className="w-full rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tu correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.pe"
                  className="w-full rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Ingresando...' : 'Continuar'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
