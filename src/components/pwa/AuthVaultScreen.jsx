import React, { useState } from 'react';
import { Fingerprint, ShieldCheck, Sparkles, ArrowRight, CheckCircle2, Loader2, Wallet } from 'lucide-react';
import { createPasskeyCredential } from '../../lib/stellarClient';

export function AuthVaultScreen({ onRegistered }) {
  const [email, setEmail] = useState('sebastian@bolsillo.pe');
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');

  const steps = [
    'Verificando Passkey (Huella / FaceID)...',
    'Creando cuenta Stellar no-custodial...',
    'Patrocinando reserva XLM y trustlines (USDC + DeFindex)...',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo válido para crear tu bóveda.');
      return;
    }

    try {
      setLoadingStep(1);
      const { credentialId } = await createPasskeyCredential(email);
      setLoadingStep(2);
      await new Promise((r) => setTimeout(r, 350));
      setLoadingStep(3);
      await new Promise((r) => setTimeout(r, 350));
      await onRegistered(email.trim().toLowerCase(), credentialId);
    } catch (err) {
      setError(err.message || 'No pudimos activar tu bóveda.');
      setLoadingStep(0);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between p-5 max-w-md mx-auto">
      {/* Top branding */}
      <div className="pt-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">Bolsillo</span>
            <span className="block text-[10px] font-bold uppercase tracking-widest text-emerald-600">
              Stellar × DeFindex
            </span>
          </div>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
          PWA • 30 seg
        </span>
      </div>

      {/* Main Card */}
      <div className="my-auto py-6 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Sin frases semilla • 100% No Custodial
          </div>
          <h1 className="text-3xl font-black tracking-tight leading-tight text-slate-900">
            Tu alcancía automática en <span className="text-emerald-600">USDC</span>
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Redondea tus consumos en soles, ahorra sin darte cuenta e invierte en una bóveda DeFindex con rendimiento diario.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4 shadow-xl shadow-slate-200/70">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Tu correo electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.pe"
              disabled={loadingStep > 0}
              className="w-full rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          {loadingStep > 0 ? (
            <div className="space-y-2.5 rounded-2xl bg-slate-50 border border-indigo-200 p-3.5">
              {steps.map((label, idx) => {
                const stepNum = idx + 1;
                const done = loadingStep > stepNum;
                const active = loadingStep === stepNum;
                return (
                  <div key={label} className="flex items-center gap-2.5 text-xs">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : active ? (
                      <Loader2 className="w-4 h-4 text-indigo-600 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                    )}
                    <span className={done || active ? 'text-slate-800 font-semibold' : 'text-slate-400'}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-500 hover:to-emerald-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Fingerprint className="w-5 h-5" />
              <span>Activar Passkey y Crear Bóveda</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-start gap-2.5 pt-1 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Patrocinamos la reserva de XLM y activamos tus trustlines a <strong className="text-slate-700">USDC</strong> y <strong className="text-slate-700">DeFindex</strong> automáticamente.
            </span>
          </div>
        </form>
      </div>

      <p className="text-center text-[11px] text-slate-400 pb-2">
        Red Stellar Testnet • Firma biométrica WebAuthn
      </p>
    </div>
  );
}
