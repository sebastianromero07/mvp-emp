import React, { useState } from 'react';
import {
  ArrowLeft,
  User,
  Database,
  Sun,
  Moon,
  LogOut,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export function SettingsScreen({
  userName,
  email,
  stellarPublicKey,
  isDark,
  onToggleTheme,
  onBack,
  onLogout,
}) {
  const [expanded, setExpanded] = useState(null); // 'profile' | 'data' | null

  return (
    <div className="space-y-4 pb-28">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer shadow-xs"
          aria-label="Volver"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            Configuración
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Administra tu perfil, datos y apariencia.
          </p>
        </div>
      </div>

      {/* Lista de opciones de Configuración */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
        {/* Mi perfil */}
        <div>
          <button
            type="button"
            onClick={() => setExpanded(expanded === 'profile' ? null : 'profile')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Mi perfil</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{userName}</p>
              </div>
            </div>
            <ChevronRight
              className={`w-4 h-4 text-slate-400 transition-transform ${
                expanded === 'profile' ? 'rotate-90' : ''
              }`}
            />
          </button>
          {expanded === 'profile' && (
            <div className="px-4 pb-4 pt-1 text-xs space-y-1.5 text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-950/50">
              <p>
                <span className="text-slate-400">Nombre:</span>{' '}
                <strong className="text-slate-900 dark:text-white">{userName}</strong>
              </p>
              <p>
                <span className="text-slate-400">Correo:</span>{' '}
                <strong className="text-slate-900 dark:text-white">{email}</strong>
              </p>
            </div>
          )}
        </div>

        {/* Mis datos */}
        <div>
          <button
            type="button"
            onClick={() => setExpanded(expanded === 'data' ? null : 'data')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Mis datos</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Seguridad Passkey y cuenta verificada
                </p>
              </div>
            </div>
            <ChevronRight
              className={`w-4 h-4 text-slate-400 transition-transform ${
                expanded === 'data' ? 'rotate-90' : ''
              }`}
            />
          </button>
          {expanded === 'data' && (
            <div className="px-4 pb-4 pt-1 text-xs space-y-1.5 text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-950/50">
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Passkey biométrico activo</span>
              </div>
              <p className="font-mono text-[10px] break-all text-slate-500 dark:text-slate-400">
                ID Cuenta: {stellarPublicKey}
              </p>
            </div>
          )}
        </div>

        {/* Tema: Claro / Oscuro */}
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Tema</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isDark ? 'Modo oscuro activado' : 'Modo claro activado'}
              </p>
            </div>
          </div>

          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => isDark && onToggleTheme()}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                !isDark
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Claro
            </button>
            <button
              type="button"
              onClick={() => !isDark && onToggleTheme()}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-950 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Oscuro
            </button>
          </div>
        </div>
      </div>

      {/* Cerrar sesión al final */}
      <button
        type="button"
        onClick={onLogout}
        className="w-full py-3.5 px-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Cerrar sesión / Cambiar cuenta</span>
      </button>
    </div>
  );
}
