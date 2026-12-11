import React from 'react';
import { AlertOctagon, AlertTriangle, Info, CheckCircle } from 'lucide-react';

export default function UrgencyBadge({ level, emergencyRequired }) {
  const normalized = (level || 'MODERATE').toUpperCase();

  const CONFIG = {
    EMERGENCY: {
      label: 'Emergency / Critical',
      badgeClass: 'bg-red-950/90 border-red-500 text-red-100 ring-2 ring-red-500/50 animate-urgent shadow-lg shadow-red-950/80',
      icon: AlertOctagon,
      iconColor: 'text-red-400',
      tagBg: 'bg-red-600 text-white',
      description: 'Immediate emergency dispatch required. Call your local emergency number now. In India, call 112.'
    },
    CRITICAL: {
      label: 'Emergency / Critical',
      badgeClass: 'bg-red-950/90 border-red-500 text-red-100 ring-2 ring-red-500/50 animate-urgent shadow-lg shadow-red-950/80',
      icon: AlertOctagon,
      iconColor: 'text-red-400',
      tagBg: 'bg-red-600 text-white',
      description: 'Immediate emergency dispatch required. Call your local emergency number now. In India, call 112.'
    },
    HIGH: {
      label: 'High Urgency',
      badgeClass: 'bg-orange-950/70 border-orange-500 text-orange-100 ring-1 ring-orange-500/30 shadow-md shadow-orange-950/50',
      icon: AlertTriangle,
      iconColor: 'text-orange-400',
      tagBg: 'bg-orange-600 text-white',
      description: 'Urgent first-aid needed. Escalate to campus health clinic or hospital promptly.'
    },
    MODERATE: {
      label: 'Moderate Urgency',
      badgeClass: 'bg-amber-950/60 border-amber-500 text-amber-100 ring-1 ring-amber-500/30',
      icon: Info,
      iconColor: 'text-amber-400',
      tagBg: 'bg-amber-600 text-slate-950',
      description: 'Standard first-aid care needed. Monitor closely for deteriorating signs.'
    },
    LOW: {
      label: 'Low Urgency / Self-Care',
      badgeClass: 'bg-emerald-950/60 border-emerald-500 text-emerald-100 ring-1 ring-emerald-500/30',
      icon: CheckCircle,
      iconColor: 'text-emerald-400',
      tagBg: 'bg-emerald-600 text-white',
      description: 'Minor concern. Follow standard localized self-care protocol.'
    }
  };

  const current = CONFIG[normalized] || CONFIG.MODERATE;
  const IconComponent = current.icon;

  return (
    <div className={`p-4 sm:p-5 rounded-2xl border ${current.badgeClass} flex items-start space-x-3.5`}>
      <IconComponent className={`w-7 h-7 ${current.iconColor} shrink-0 mt-0.5`} />
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className={`px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-md ${current.tagBg}`}>
            {current.label}
          </span>
          {emergencyRequired && (
            <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-widest bg-red-500/20 text-red-300 border border-red-500/40 rounded-md animate-pulse">
              SOS Immediate
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-95">
          {current.description}
        </p>
      </div>
    </div>
  );
}
