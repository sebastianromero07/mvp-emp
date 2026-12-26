import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  Camera,
  User,
  FileText,
  ShieldCheck,
  Fingerprint,
  Sun,
  Moon,
  Gauge,
  LogOut,
  ChevronRight,
} from 'lucide-react';

export function SettingsScreen({
  userName,
  email,
  avatarUrl,
  onChangeAvatar,
  onChangeUserName,
  stellarPublicKey,
  vaultBalanceUsdc = 0,
  pendingPen = 0,
  isDark,
  onToggleTheme,
  onOpenSupport,
  onOpenRules,
  onBack,
  onLogout,
}) {
  const [expanded, setExpanded] = useState(null); // 'details' | 'statements' | 'audit' | null
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [nameInput, setNameInput] = useState(userName);
  const fileInputRef = useRef(null);

  const initials = (userName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNameBlur = () => {
    if (nameInput.trim()) {
      onChangeUserName(nameInput.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white overflow-y-auto animate-slide-in-right">
      <div className="max-w-md mx-auto px-4 pt-5 pb-10 space-y-5">
        {/* Top bar: Flecha atrás y Soporte (?) */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="p-2 -ml-2 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {onOpenSupport && (
            <button
              type="button"
              onClick={onOpenSupport}
              className="p-2 -mr-2 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Ayuda y soporte"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Avatar con cámara + Nombre completo */}
        <div className="flex items-center gap-4 pt-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative w-16 h-16 rounded-full bg-gradient-to-br from-indigo-600 to-emerald-500 text-white flex items-center justify-center text-xl font-black shadow-md shrink-0 cursor-pointer group"
            title="Cambiar foto de perfil"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={userName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Camera className="w-3.5 h-3.5" />
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="min-w-0">
            <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white truncate">
              {userName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{email}</p>
          </div>
        </div>

        {/* Sección: Cuenta */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
            Cuenta
          </p>

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 shadow-sm overflow-hidden">
            {/* Detalles de la cuenta */}
            <div>
              <button
                type="button"
                onClick={() => setExpanded(expanded === 'details' ? null : 'details')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Detalles de la cuenta
                  </span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    expanded === 'details' ? 'rotate-90' : ''
                  }`}
                />
              </button>
              {expanded === 'details' && (
                <div className="px-4 pb-4 pt-1 space-y-2.5 bg-slate-50/70 dark:bg-slate-950/50">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onBlur={handleNameBlur}
                      className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Correo: <strong className="text-slate-800 dark:text-slate-200">{email}</strong>
                  </p>
                </div>
              )}
            </div>

            {/* Estados de cuenta */}
            <div>
              <button
                type="button"
                onClick={() => setExpanded(expanded === 'statements' ? null : 'statements')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Estados de cuenta
                  </span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    expanded === 'statements' ? 'rotate-90' : ''
                  }`}
                />
              </button>
              {expanded === 'statements' && (
                <div className="px-4 pb-4 pt-1 text-xs space-y-1.5 bg-slate-50/70 dark:bg-slate-950/50 text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>Cuenta en Dólares</span>
                    <strong className="font-mono text-slate-900 dark:text-white">
                      ${Number(vaultBalanceUsdc).toFixed(2)} USD
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Ahorro pendiente a depositar</span>
                    <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                      S/ {Number(pendingPen).toFixed(2)}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Auditar mi saldo */}
            <div>
              <button
                type="button"
                onClick={() => setExpanded(expanded === 'audit' ? null : 'audit')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Auditar mi saldo
                  </span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    expanded === 'audit' ? 'rotate-90' : ''
                  }`}
                />
              </button>
              {expanded === 'audit' && (
                <div className="px-4 pb-4 pt-1 text-xs space-y-1 bg-slate-50/70 dark:bg-slate-950/50">
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    ✓ Reserva verificada 1:1 en dólares digitales
                  </p>
                  <p className="font-mono text-[10px] break-all text-slate-500 dark:text-slate-400">
                    ID: {stellarPublicKey}
                  </p>
                </div>
              )}
            </div>

            {/* Autenticación biométrica */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <Fingerprint className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Autenticación biométrica
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBiometricEnabled((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  biometricEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
                aria-label="Autenticación biométrica"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    biometricEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Apariencia (Tema Claro / Oscuro) */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                {isDark ? (
                  <Moon className="w-5 h-5 text-amber-400 shrink-0" />
                ) : (
                  <Sun className="w-5 h-5 text-amber-500 shrink-0" />
                )}
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Apariencia
                </span>
              </div>
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => isDark && onToggleTheme()}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    !isDark ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-400'
                  }`}
                >
                  Claro
                </button>
                <button
                  type="button"
                  onClick={() => !isDark && onToggleTheme()}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    isDark ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Oscuro
                </button>
              </div>
            </div>

            {/* Límites y Reglas */}
            <button
              type="button"
              onClick={onOpenRules}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Gauge className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Reglas y límites de ahorro
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* Cerrar sesión */}
            <button
              type="button"
              onClick={onLogout}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <LogOut className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                  Cerrar sesión
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-rose-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
