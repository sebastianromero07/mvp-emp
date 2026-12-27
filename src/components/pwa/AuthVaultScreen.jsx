import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  QrCode,
  ShieldCheck,
  Target,
  Flame,
  Eye,
  EyeOff,
  Lock,
  Fingerprint,
} from 'lucide-react';
import { FinCapitalLogo } from './FinCapitalLogo';
import {
  generateStellarTestnetKeypair,
  encryptSeedWithPin,
  fundWithFriendbotTestnet,
  ensureUsdcTrustlineTestnet,
  setSessionUnlockedSeed,
  createPasskeyCredential,
  saveEncryptedWallet,
  loadEncryptedWallet,
  decryptSeedWithPin,
} from '../../lib/stellarClient';

const SLIDES = [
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
  const [showWelcome, setShowWelcome] = useState(false);
  const [authMode, setAuthMode] = useState(null); // null | 'signin' | 'signup'
  const [pinStep, setPinStep] = useState(false);
  const [pin, setPin] = useState('');
  const [enableBiometrics, setEnableBiometrics] = useState(true);
  const [name, setName] = useState('Sebastian');
  const [email, setEmail] = useState('sebastian@fincapital.pe');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMsg, setForgotMsg] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [error, setError] = useState('');

  const slide = SLIDES[slideIndex];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo válido para continuar.');
      return;
    }
    if (!password.trim()) {
      setError('Ingresa tu contraseña para continuar.');
      return;
    }

    const existing = loadEncryptedWallet();
    if (authMode === 'signin' && existing && existing.email === email.trim().toLowerCase()) {
      // Ya tiene wallet cifrada: pedir su PIN para desbloquear
      setPinStep(true);
      return;
    }

    // Ir al paso de crear PIN de 6 dígitos + Face ID opcional
    setPinStep(true);
  };

  const handlePinConfirm = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(pin)) {
      setError('El PIN debe tener exactamente 6 dígitos.');
      return;
    }

    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const existing = loadEncryptedWallet();

      if (authMode === 'signin' && existing && existing.email === cleanEmail) {
        setStatusNote('Verificando PIN...');
        await decryptSeedWithPin(existing.encryptedSeed, pin);
        await onRegistered(cleanEmail, existing.passkeyId || 'pk_local', {
          publicKey: existing.publicKey,
          encryptedSeed: existing.encryptedSeed,
          fundTestnet: false,
          friendbotFunded: existing.friendbotFunded,
          xlmBalance: existing.xlmBalance,
        });
        return;
      }

      setStatusNote('Generando cuenta en Stellar Testnet...');
      const { publicKey, secretSeed } = await generateStellarTestnetKeypair();
      const encryptedSeed = await encryptSeedWithPin(secretSeed, pin);

      let passkeyId = `pin_${Date.now().toString(36)}`;
      if (enableBiometrics) {
        setStatusNote('Activando Face ID / Huella opcional...');
        const cred = await createPasskeyCredential(cleanEmail);
        passkeyId = cred.credentialId;
      }

      setStatusNote('Fondeando XLM gratis con Friendbot Testnet...');
      const fb = await fundWithFriendbotTestnet(publicKey);

      setSessionUnlockedSeed(secretSeed);
      if (fb.funded) {
        setStatusNote('Activando trustline USDC Testnet...');
        try {
          await ensureUsdcTrustlineTestnet(secretSeed);
        } catch {
          // Si falla la trustline por red, el usuario puede activarla desde Auditar
        }
      }

      saveEncryptedWallet({
        email: cleanEmail,
        publicKey,
        encryptedSeed,
        biometricEnabled: enableBiometrics,
        passkeyId,
        friendbotFunded: fb.funded,
        xlmBalance: fb.xlmBalance,
      });

      await onRegistered(cleanEmail, passkeyId, {
        publicKey,
        encryptedSeed,
        fundTestnet: !fb.funded,
        friendbotFunded: fb.funded,
        xlmBalance: fb.xlmBalance,
      });
    } catch (err) {
      setError(err.message || 'No se pudo completar el registro.');
      setLoading(false);
      setStatusNote('');
    }
  };

  // Paso 2: Crear o ingresar PIN de 6 dígitos + Face ID opcional
  if (authMode && pinStep) {
    const existing = loadEncryptedWallet();
    const isUnlock = authMode === 'signin' && existing && existing.email === email.trim().toLowerCase();
    return (
      <div className="fixed inset-0 z-50 bg-white text-slate-900 flex flex-col justify-between px-5 pt-5 pb-7 max-w-md mx-auto animate-slide-in-right">
        <div className="space-y-6">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                setPinStep(false);
                setPin('');
                setError('');
              }}
              className="p-2 -ml-2 rounded-full text-slate-800 hover:bg-slate-100 cursor-pointer"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              {isUnlock ? 'Ingresa tu PIN de seguridad' : 'Crea tu PIN de 6 dígitos'}
            </h2>
            <p className="text-sm text-slate-500">
              {isUnlock
                ? 'Tu PIN desbloquea tu cuenta en Stellar Testnet.'
                : 'Con este PIN protegerás tu cuenta y firmarás tus operaciones.'}
            </p>
          </div>

          <form id="pin-form" onSubmit={handlePinConfirm} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              autoFocus
              className="w-full rounded-2xl bg-slate-100 px-4 py-4 text-center text-2xl tracking-[0.55em] font-mono font-black text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {!isUnlock && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Fingerprint className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Activar Face ID / Huella</p>
                    <p className="text-[11px] text-slate-500">Opcional, para firmar más rápido</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEnableBiometrics((v) => !v)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                    enableBiometrics ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      enableBiometrics ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}

            {statusNote && (
              <p className="text-xs text-indigo-600 font-semibold text-center">{statusNote}</p>
            )}

            {error && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}
          </form>
        </div>

        <button
          type="submit"
          form="pin-form"
          disabled={loading || pin.length !== 6}
          className={`w-full py-4 rounded-full font-bold text-sm transition-colors cursor-pointer ${
            pin.length === 6 && !loading
              ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-md'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {loading ? 'Conectando a Stellar Testnet...' : isUnlock ? 'Desbloquear cuenta' : 'Crear cuenta y fondear Testnet'}
        </button>
      </div>
    );
  }

  // Pantalla completa de Iniciar sesión / Crear cuenta (desliza desde la derecha, estilo captura 2)
  if (authMode) {
    const canSubmit = email.trim().includes('@') && password.trim().length > 0 && !loading;
    return (
      <div className="fixed inset-0 z-50 bg-white text-slate-900 flex flex-col justify-between px-5 pt-5 pb-7 max-w-md mx-auto animate-slide-in-right">
        <div className="space-y-6">
          {/* Top bar: solo flecha atrás (sin auriculares) */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode(null);
                setError('');
                setForgotMsg(false);
              }}
              className="p-2 -ml-2 rounded-full text-slate-800 hover:bg-slate-100 cursor-pointer"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Título y subtítulo */}
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              {authMode === 'signin'
                ? 'Iniciar sesión en FinCapital'
                : 'Crear cuenta en FinCapital'}
            </h2>
            <p className="text-sm text-slate-500">
              {authMode === 'signin'
                ? 'Ingresa tu correo y contraseña para iniciar sesión.'
                : 'Completa tus datos para crear tu cuenta.'}
            </p>
          </div>

          {/* Inputs limpios estilo captura */}
          <form id="auth-form" onSubmit={handleSubmit} className="space-y-3.5">
            {authMode === 'signup' && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre completo"
                className="w-full rounded-2xl bg-slate-100 px-4 py-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo electrónico"
              className="w-full rounded-2xl bg-slate-100 px-4 py-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full rounded-2xl bg-slate-100 px-4 py-4 pr-12 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 cursor-pointer"
                aria-label="Mostrar u ocultar contraseña"
              >
                {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>

            {authMode === 'signin' && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => setForgotMsg(true)}
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  ¿Olvidaste tu contraseña?
                </button>
                {forgotMsg && (
                  <p className="text-xs text-slate-500 mt-1.5">
                    Te enviamos un enlace de recuperación a {email || 'tu correo'}.
                  </p>
                )}
              </div>
            )}

            {error && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}
          </form>
        </div>

        {/* Botón inferior */}
        <button
          type="submit"
          form="auth-form"
          disabled={!canSubmit}
          className={`w-full py-4 rounded-full font-bold text-sm transition-colors cursor-pointer ${
            canSubmit
              ? 'bg-slate-950 hover:bg-slate-800 text-white shadow-md'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {loading
            ? 'Ingresando...'
            : authMode === 'signin'
              ? 'Iniciar sesión'
              : 'Crear cuenta'}
        </button>
      </div>
    );
  }

  // Pantalla principal independiente (sin barras de onboarding arriba)
  if (showWelcome) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between px-5 pt-6 pb-7 max-w-md mx-auto animate-fade-in">
        <div />

        <div className="my-auto flex flex-col items-center text-center space-y-4">
          <FinCapitalLogo className="w-20 h-20 rounded-3xl shadow-lg" />
          <h1 className="text-4xl font-black tracking-tight text-slate-900">
            FinCapital
          </h1>
          <p className="text-sm text-slate-600 max-w-xs leading-relaxed">
            Tu cuenta en dólares y ahorro automático desde Perú
          </p>
        </div>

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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between px-5 pt-4 pb-6 max-w-md mx-auto select-none">
      {/* Barra superior: solo progreso segmentado de 4 pasos (sin auriculares ni flecha) */}
      <div>
        <div className="grid grid-cols-4 gap-1.5">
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
      </div>

      {/* Contenido central: tocar izquierda retrocede, derecha avanza */}
      <div
        className="my-auto py-4 flex flex-col items-center text-center space-y-6 cursor-pointer"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const isLeft = e.clientX < rect.left + rect.width / 2;
          if (isLeft) {
            setSlideIndex((prev) => Math.max(0, prev - 1));
          } else if (slideIndex === SLIDES.length - 1) {
            setShowWelcome(true);
          } else {
            setSlideIndex((prev) => prev + 1);
          }
        }}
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

      {/* Pie inferior de las 4 pantallas de onboarding: Omitir / Siguiente */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setShowWelcome(true)}
          className="py-3.5 px-5 rounded-full text-slate-500 hover:text-slate-900 font-bold text-sm transition-colors cursor-pointer"
        >
          Omitir
        </button>
        <button
          type="button"
          onClick={() => {
            if (slideIndex === SLIDES.length - 1) {
              setShowWelcome(true);
            } else {
              setSlideIndex((prev) => prev + 1);
            }
          }}
          className="py-3.5 px-7 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <span>{slideIndex === SLIDES.length - 1 ? 'Empezar' : 'Siguiente'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
