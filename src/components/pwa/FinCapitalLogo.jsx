import React from 'react';

export function FinCapitalLogo({ className = 'w-9 h-9', showBadge = true }) {
  const svg = (
    <svg viewBox="0 0 100 100" className={showBadge ? 'w-full h-full' : className} fill="none">
      <defs>
        <linearGradient id="fcArcGrad" x1="15" y1="20" x2="85" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="fcFGrad" x1="40" y1="28" x2="62" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>

      {/* Outer notched/ticked 270-degree arc (from 9 o'clock clockwise to 6 o'clock) */}
      <path
        d="M 17 50 A 33 33 0 1 1 50 83"
        stroke="url(#fcArcGrad)"
        strokeWidth="3.5"
        strokeDasharray="1.8 2.2"
        strokeLinecap="butt"
        opacity="0.85"
      />

      {/* Main bold 270-degree arc */}
      <path
        d="M 22 50 A 28 28 0 1 1 50 78"
        stroke="url(#fcArcGrad)"
        strokeWidth="7.5"
        strokeLinecap="butt"
      />

      {/* Inner highlight rim */}
      <path
        d="M 25.5 50 A 24.5 24.5 0 1 1 50 74.5"
        stroke="#BAE6FD"
        strokeWidth="1.2"
        opacity="0.45"
      />

      {/* Geometric "F" in center */}
      <path
        d="M 42 33 H 62 L 58.5 39 H 48.5 V 47.5 H 57.5 L 55 53 H 48.5 V 66 H 42 V 33 Z"
        fill="url(#fcFGrad)"
      />
    </svg>
  );

  if (!showBadge) return svg;

  return (
    <div
      className={`${className} rounded-xl bg-[#0A0F1D] border border-slate-700/60 p-1 flex items-center justify-center shadow-xs shrink-0`}
    >
      {svg}
    </div>
  );
}
