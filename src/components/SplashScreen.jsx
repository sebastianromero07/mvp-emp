import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { FinCapitalLogo } from './pwa/FinCapitalLogo';

export function SplashScreen({ onComplete }) {
  // 'INTRO' (Netflix Ta-dum sequence) -> 'BLUR_PROMPT' (Blurred screen with "Continuar" button)
  const [phase, setPhase] = useState('INTRO');
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // 1. Synthesize iconic cinematic "Ta-dum" sound
    const playTaDum = () => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();

        // 1st note: Low impact cinematic bass "Ta"
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(85, ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.38);

        gain1.gain.setValueAtTime(0.65, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 0.45);

        // 2nd note: Resonant chord swell "DUM"
        setTimeout(() => {
          try {
            const chordFreqs = [130.81, 164.81, 196.00, 261.63]; // C3, E3, G3, C4
            chordFreqs.forEach((freq) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(freq, ctx.currentTime);

              gain.gain.setValueAtTime(0.18, ctx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.25);

              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(ctx.currentTime);
              osc.stop(ctx.currentTime + 1.3);
            });
          } catch {}
        }, 110);
      } catch {
        // Silently ignore if browser policies restrict unprompted audio
      }
    };

    playTaDum();

    // 2. Advance from Netflix Intro to the Blurred Prompt Screen after 2.4s
    const timer = setTimeout(() => {
      setPhase('BLUR_PROMPT');
    }, 2400);

    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    setIsExiting(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 400);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] transition-opacity duration-400 select-none ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* ======================================================== */}
      {/* STAGE 1: NETFLIX-STYLE CINEMATIC INTRO ("BOLSILLO")      */}
      {/* ======================================================== */}
      {phase === 'INTRO' && (
        <div className="absolute inset-0 bg-[#030611] flex flex-col items-center justify-center overflow-hidden">
          {/* Subtle Skip button in corner */}
          <button
            type="button"
            onClick={() => setPhase('BLUR_PROMPT')}
            className="absolute top-5 right-5 text-xs text-slate-500 hover:text-white px-3 py-1.5 rounded-full bg-white/5 border border-white/10 z-30 transition-colors"
          >
            Saltar
          </button>

          {/* Deep radial background ambient glow */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-indigo-600/20 blur-[130px] pointer-events-none" />
          <div className="absolute w-[300px] h-[300px] rounded-full bg-purple-600/25 blur-[100px] pointer-events-none animate-pulse" />

          {/* Animated Spectrum Vertical Ribbons (Netflix signature lines) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
            <div
              className="w-1.5 h-full bg-gradient-to-b from-transparent via-indigo-500 to-transparent mx-3"
              style={{ animation: 'netflixLightRay 2.1s ease-out forwards' }}
            />
            <div
              className="w-1.5 h-full bg-gradient-to-b from-transparent via-purple-500 to-transparent mx-2"
              style={{ animation: 'netflixLightRay 2.1s ease-out 0.15s forwards' }}
            />
            <div
              className="w-1.5 h-full bg-gradient-to-b from-transparent via-cyan-400 to-transparent mx-4"
              style={{ animation: 'netflixLightRay 2.1s ease-out 0.08s forwards' }}
            />
          </div>

          {/* Center Title: "FINCAPITAL" zooming in with luminous glow */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
            <div
              className="relative flex flex-col items-center"
              style={{ animation: 'netflixZoomIn 2.4s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
            >
              <FinCapitalLogo className="w-20 h-20 mb-4" showBadge={false} />
              <h1
                className="text-4xl sm:text-6xl md:text-7xl font-black uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-indigo-400 drop-shadow-[0_0_45px_rgba(56,189,248,0.65)]"
                style={{
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  letterSpacing: '0.28em',
                  animation: 'netflixPulseGlow 2s ease-in-out infinite',
                }}
              >
                FINCAPITAL
              </h1>

              {/* Horizontal lens sweep streak */}
              <div className="absolute -bottom-2 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-pulse" />
            </div>

            <span className="text-xs uppercase tracking-[0.4em] text-cyan-300/80 font-bold mt-4 opacity-80 animate-fade-in">
              Alcancía Inteligente USDC
            </span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 2: BLURRED FROSTED SCREEN WITH "CONTINUAR" BUTTON  */}
      {/* ======================================================== */}
      {phase === 'BLUR_PROMPT' && (
        <div className="absolute inset-0 backdrop-blur-2xl bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center animate-fade-in z-20">
          {/* Subtle ambient lighting */}
          <div className="absolute w-80 h-80 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />

          {/* Center Card */}
          <div className="relative z-10 max-w-sm w-full flex flex-col items-center">
            {/* FinCapital Brand Icon */}
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-500/40 to-purple-600/40 p-0.5 shadow-2xl shadow-cyan-500/25 mb-5 animate-scale-up">
              <div className="w-full h-full bg-[#0A0F1D] rounded-[22px] flex items-center justify-center p-2">
                <FinCapitalLogo className="w-full h-full" showBadge={false} />
              </div>
            </div>

            {/* Brand Title & Description */}
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
              FinCapital
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-xs leading-relaxed mb-8">
              Tu alcancía inteligente en USDC con redondeo automático, metas y rendimiento diario.
            </p>

            {/* Center "Continuar" Button requested by user */}
            <button
              type="button"
              onClick={handleContinue}
              className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-base sm:text-lg shadow-xl shadow-indigo-600/40 active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer group"
            >
              <span>Continuar</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </button>

            <span className="text-[11px] text-slate-400 font-medium mt-4">
              Toca para ingresar a tu billetera
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

