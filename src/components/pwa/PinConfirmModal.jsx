import React, { useState } from 'react';
import { Lock, Fingerprint, X, ShieldCheck } from 'lucide-react';
import {
  decryptSeedWithPin,
  getSessionUnlockedSeed,
  loadEncryptedWallet,
  signStellarActionWithPasskey,
} from '../../lib/stellarClient';

export function PinConfirmModal({ isOpen, actionLabel, onConfirm, onClose }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const wallet = loadEncryptedWallet();
  const faceIdEnabled = Boolean(wallet?.biometricEnabled);

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(pin)) {
      setError('Ingresa tu PIN de 6 dígitos.');
      return;
    }
    setLoading(true);
    try {
      let secretSeed = getSessionUnlockedSeed();
      if (wallet?.encryptedSeed) {
        secretSeed = await decryptSeedWithPin(wallet.encryptedSeed, pin);
      }
      const sig = `pin_testnet_${Date.now().toString(36)}`;
      setPin('');
      await onConfirm(sig, secretSeed);
    } catch (err) {
      setError(err.message || 'PIN incorrecto.');
    } finally {
      setLoading(false);
    }
  };

  const handleFaceId = async () => {
    setError('');
    setLoading(true);
    try {
      const secretSeed = getSessionUnlockedSeed();
      if (!secretSeed) {
        setError('Ingresa tu PIN de 6 dígitos una vez en esta sesión para firmar transacciones.');
        setLoading(false);
        return;
      }
      const sig = await signStellarActionWithPasskey(actionLabel || 'stellar_tx');
      setPin('');
      await onConfirm(sig, secretSeed);
    } catch (err) {
      setError(err.message || 'No se pudo verificar Face ID / Huella.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Autorizar operación
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {actionLabel || 'Firma en Stellar Testnet'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handlePinSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ingresa tu PIN de 6 dígitos
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              autoFocus
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-3 text-center text-xl tracking-[0.5em] font-mono font-black text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || pin.length !== 6}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Firmando en Testnet...' : 'Confirmar con PIN'}
          </button>
        </form>

        {faceIdEnabled && (
          <button
            type="button"
            disabled={loading}
            onClick={handleFaceId}
            className="w-full py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Fingerprint className="w-4 h-4" />
            <span>Usar Face ID / Huella</span>
          </button>
        )}

        <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Tu llave Stellar se descifra solo en tu dispositivo</span>
        </p>
      </div>
    </div>
  );
}
