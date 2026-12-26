import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  HelpCircle,
  Send,
  Search,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { FinCapitalLogo } from './FinCapitalLogo';

const FAQS = [
  {
    q: '¿Cómo funciona el redondeo automático?',
    a: 'Cada consumo en Yape, BCP, BBVA o Interbank se redondea al múltiplo de S/ 1, S/ 2 o S/ 5 que elijas en Reglas y se suma a tu ahorro pendiente.',
  },
  {
    q: '¿Cómo abono mi ahorro por QR Yape / CCE?',
    a: 'En Inicio, toca Abonar dentro de tu tarjeta verde, genera el QR con el monto exacto y confirma el pago para pasarlo a tu cuenta en Dólares.',
  },
  {
    q: '¿Cómo retiro mis dólares a mi banco en Perú?',
    a: 'Toca Retirar en Tu cuenta en Dólares, elige Yape / Plin o CCI Interbancario, ingresa tu número y confirma el monto.',
  },
  {
    q: '¿Cómo se audita mi cuenta en Dólares?',
    a: 'Pulsa el botón Auditar en tu tarjeta principal para verificar tu llave pública y el respaldo 1:1 de tu saldo.',
  },
];

export function SupportModal({ isOpen, userName, onClose }) {
  const [query, setQuery] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [sentMsg, setSentMsg] = useState(false);

  if (!isOpen) return null;

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatMsg.trim()) return;
    setSentMsg(true);
    setChatMsg('');
    setTimeout(() => {
      setSentMsg(false);
      setShowChat(false);
    }, 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera oscura estilo Intercom / Meru */}
        <div className="bg-[#18181B] text-white p-5 rounded-t-3xl space-y-5">
          <div className="flex items-center justify-between">
            <FinCapitalLogo className="w-9 h-9" />
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['A', 'F', 'S'].map((letter, idx) => (
                  <div
                    key={idx}
                    className="w-7 h-7 rounded-full bg-indigo-600 border-2 border-[#18181B] flex items-center justify-center text-[11px] font-bold"
                  >
                    {letter}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Cerrar soporte"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-1 pb-2">
            <p className="text-2xl font-black text-slate-200">Hola {userName} 👋</p>
            <h3 className="text-2xl font-black leading-tight text-white">
              ¿Cómo podemos ayudarte?
            </h3>
          </div>
        </div>

        {/* Cuerpo claro/oscuro con tarjetas */}
        <div className="p-4 -mt-3 space-y-3">
          {/* Tarjeta 1: Mensajes y Ayuda */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowChat((v) => !v)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
            >
              <span className="text-sm font-bold text-slate-900 dark:text-white">Mensajes</span>
              <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </button>
            <button
              type="button"
              onClick={() => setOpenFaqIdx(0)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
            >
              <span className="text-sm font-bold text-slate-900 dark:text-white">Ayuda</span>
              <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </button>
          </div>

          {/* Tarjeta 2: Iniciar una conversación */}
          <button
            type="button"
            onClick={() => setShowChat((v) => !v)}
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between shadow-xs hover:border-indigo-300 cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Iniciar una conversación
            </span>
            <Send className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </button>

          {showChat && (
            <form
              onSubmit={handleSendChat}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/40 p-3.5 space-y-2.5 shadow-xs"
            >
              {sentMsg ? (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 py-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>¡Mensaje enviado! Te responderemos en breve.</span>
                </div>
              ) : (
                <>
                  <textarea
                    rows={2}
                    value={chatMsg}
                    onChange={(e) => setChatMsg(e.target.value)}
                    placeholder="Escribe tu consulta para nuestro equipo..."
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Enviar mensaje
                  </button>
                </>
              )}
            </form>
          )}

          {/* Tarjeta 3: Buscar ayuda + FAQs */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar ayuda..."
                className="flex-1 bg-transparent text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <Search className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredFaqs.map((faq, idx) => (
                <div key={faq.q} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                    className="w-full flex items-center justify-between text-left gap-2 cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {faq.q}
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 text-indigo-500 shrink-0 transition-transform ${
                        openFaqIdx === idx ? 'rotate-90' : ''
                      }`}
                    />
                  </button>
                  {openFaqIdx === idx && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
