import React, { useState } from 'react';
import { Target, Plus, Sparkles, X } from 'lucide-react';
import { MetaDetailView } from './MetaDetailView';

const INITIAL_METAS = [
  {
    id: 'm-laptop',
    name: 'Comprar Laptop',
    savedPen: 1450,
    targetPen: 4200,
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80',
    transactions: [],
  },
  {
    id: 'm-uni',
    name: 'Pagar Universidad',
    savedPen: 3200,
    targetPen: 8500,
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=700&q=80',
    transactions: [],
  },
  {
    id: 'm-auto',
    name: 'Comprar Auto',
    savedPen: 9800,
    targetPen: 35000,
    image:
      'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=700&q=80',
    transactions: [],
  },
  {
    id: 'm-casa',
    name: 'Comprar Casa',
    savedPen: 24500,
    targetPen: 180000,
    image:
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=700&q=80',
    transactions: [],
  },
  {
    id: 'm-viaje',
    name: 'Viaje Soñado',
    savedPen: 2100,
    targetPen: 5500,
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
    transactions: [],
  },
];

const PRESET_IMAGES = [
  {
    label: 'Laptop',
    url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Viaje',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Auto',
    url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Casa',
    url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=700&q=80',
  },
];

export function MetasScreen({ vaultBalanceUsdc }) {
  const [metas, setMetas] = useState(INITIAL_METAS);
  const [selectedMetaId, setSelectedMetaId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [targetPen, setTargetPen] = useState('3000');
  const [selectedImg, setSelectedImg] = useState(PRESET_IMAGES[0].url);

  const selectedMeta = metas.find((m) => m.id === selectedMetaId) || null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || Number(targetPen) <= 0) return;
    setMetas((prev) => [
      {
        id: `m-${Date.now()}`,
        name: name.trim(),
        savedPen: 0,
        targetPen: Number(targetPen),
        image: selectedImg,
        transactions: [],
      },
      ...prev,
    ]);
    setName('');
    setTargetPen('3000');
    setShowCreate(false);
  };

  const handleDeposit = (id, amountPen = 100) => {
    setMetas((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              savedPen: Math.min(m.targetPen, m.savedPen + amountPen),
              transactions: [
                {
                  id: `tx-${Date.now()}`,
                  type: 'deposit',
                  label: 'Aporte a meta',
                  amountPen,
                },
                ...(m.transactions || []),
              ],
            }
          : m
      )
    );
  };

  const handleMoveToMeta = (fromId, toId, amountPen) => {
    const targetMeta = metas.find((m) => m.id === toId);
    const fromMeta = metas.find((m) => m.id === fromId);
    setMetas((prev) =>
      prev.map((m) => {
        if (m.id === fromId) {
          return {
            ...m,
            savedPen: Math.max(0, m.savedPen - amountPen),
            transactions: [
              {
                id: `tx-out-${Date.now()}`,
                type: 'move_out',
                label: `Movido a ${targetMeta?.name || 'otra meta'}`,
                amountPen,
              },
              ...(m.transactions || []),
            ],
          };
        }
        if (m.id === toId) {
          return {
            ...m,
            savedPen: Math.min(m.targetPen, m.savedPen + amountPen),
            transactions: [
              {
                id: `tx-in-${Date.now()}`,
                type: 'deposit',
                label: `Recibido de ${fromMeta?.name || 'otra meta'}`,
                amountPen,
              },
              ...(m.transactions || []),
            ],
          };
        }
        return m;
      })
    );
  };

  const handleDeleteMeta = (id) => {
    setMetas((prev) => prev.filter((m) => m.id !== id));
    setSelectedMetaId(null);
  };

  if (selectedMeta) {
    return (
      <MetaDetailView
        meta={selectedMeta}
        allMetas={metas}
        onBack={() => setSelectedMetaId(null)}
        onDeposit={handleDeposit}
        onMoveToMeta={handleMoveToMeta}
        onDeleteMeta={handleDeleteMeta}
      />
    );
  }

  return (
    <div className="space-y-4 pb-28">
      {/* Header de Metas */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Tus Metas</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Toca una meta para ver detalles y rendimiento.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Meta</span>
        </button>
      </div>

      {/* Formulario rápido para crear meta */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/35 p-4 space-y-3 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Crear nueva meta</span>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Comprar Laptop, Maestría..."
            className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white"
          />
          <input
            type="number"
            min="50"
            step="50"
            value={targetPen}
            onChange={(e) => setTargetPen(e.target.value)}
            placeholder="Monto objetivo en S/"
            className="w-full rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs font-mono font-bold text-slate-900 dark:text-white"
          />
          <div className="grid grid-cols-4 gap-2">
            {PRESET_IMAGES.map((img) => (
              <button
                key={img.label}
                type="button"
                onClick={() => setSelectedImg(img.url)}
                className={`rounded-xl overflow-hidden border-2 cursor-pointer ${
                  selectedImg === img.url ? 'border-indigo-600' : 'border-transparent'
                }`}
              >
                <img src={img.url} alt={img.label} className="w-full h-11 object-cover" />
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold cursor-pointer"
          >
            Guardar Meta
          </button>
        </form>
      )}

      {/* Grilla Vertical de 2 Columnas */}
      <div className="grid grid-cols-2 gap-3">
        {metas.map((meta) => {
          const pct = Math.min(100, Math.round((meta.savedPen / meta.targetPen) * 100));
          return (
            <div
              key={meta.id}
              onClick={() => setSelectedMetaId(meta.id)}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors"
            >
              {/* Imagen */}
              <div className="relative h-28 w-full bg-gradient-to-br from-indigo-100 to-emerald-100 dark:from-indigo-950 dark:to-emerald-950">
                <img
                  src={meta.image}
                  alt={meta.name}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
                <span className="absolute top-2.5 right-2.5 text-[10px] font-black px-2 py-0.5 rounded-full bg-white/95 text-slate-900 shadow-xs">
                  {pct}%
                </span>
                <h3 className="absolute bottom-2.5 left-3 right-3 text-sm font-black text-white leading-tight drop-shadow-xs">
                  {meta.name}
                </h3>
              </div>

              {/* Monto y progreso */}
              <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div>
                    <span className="block text-sm font-black font-mono text-slate-900 dark:text-white">
                      S/ {meta.savedPen.toLocaleString('es-PE')}
                    </span>
                    <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      de S/ {meta.targetPen.toLocaleString('es-PE')}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeposit(meta.id, 100);
                  }}
                  className="w-full py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 hover:text-indigo-700 dark:hover:text-indigo-300 text-slate-700 dark:text-slate-200 text-[11px] font-extrabold transition-colors cursor-pointer"
                >
                  + Aportar S/ 100
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Respaldo en DeFindex */}
      <div className="rounded-3xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 p-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="text-xs">
          <p className="font-extrabold text-emerald-900 dark:text-emerald-200">
            Respaldado por tu bóveda DeFindex (${Number(vaultBalanceUsdc).toFixed(2)} USDC)
          </p>
          <p className="text-emerald-700 dark:text-emerald-300/80">
            Cada sol ahorrado en tus metas genera rendimiento diario automático.
          </p>
        </div>
      </div>
    </div>
  );
}
