import React, { useEffect } from 'react';
import { AlertCircle, X, CheckCircle, Info } from 'lucide-react';

export default function Toast({ message, type = 'error', onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const CONFIG = {
    error: {
      border: 'border-red-500/50 bg-red-950/90 text-red-200',
      icon: AlertCircle,
      iconColor: 'text-red-400'
    },
    success: {
      border: 'border-emerald-500/50 bg-emerald-950/90 text-emerald-200',
      icon: CheckCircle,
      iconColor: 'text-emerald-400'
    },
    info: {
      border: 'border-sky-500/50 bg-sky-950/90 text-sky-200',
      icon: Info,
      iconColor: 'text-sky-400'
    }
  };

  const current = CONFIG[type] || CONFIG.error;
  const IconComponent = current.icon;

  return (
    <div
      role="alert"
      className={`fixed bottom-5 right-5 z-50 max-w-md w-full p-4 rounded-2xl border shadow-2xl backdrop-blur-md flex items-start space-x-3 transition-all animate-in fade-in slide-in-from-bottom-5 ${current.border}`}
    >
      <IconComponent className={`w-5 h-5 ${current.iconColor} shrink-0 mt-0.5`} />
      <div className="flex-1 text-xs leading-relaxed font-medium">
        {message}
      </div>
      <button
        onClick={onClose}
        className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
