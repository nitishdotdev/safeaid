import React from 'react';
import { Shield, PhoneCall, Info } from 'lucide-react';

export default function Header({ onOpenDisclaimer, onOpenEmergencyContacts }) {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand & Identity */}
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg shadow-rose-950/50 border border-rose-400/30 shrink-0"
            aria-hidden="true"
          >
            <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span itemProp="name" className="text-xl font-black tracking-tight text-white">SafeAid</span>
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase bg-rose-500/20 text-rose-300 rounded-md border border-rose-500/30 hidden sm:inline">
                Campus Safety
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Accessible Multimodal Emergency Companion</p>
          </div>
        </div>

        {/* Header Actions */}
        <nav aria-label="Quick Actions" className="flex items-center space-x-2 sm:space-x-3">
          <button
            onClick={onOpenDisclaimer}
            type="button"
            className="flex items-center space-x-1.5 min-h-11 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 rounded-xl border border-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
            aria-label="Safety Disclaimer"
          >
            <Info className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span className="hidden sm:inline">Safety Disclaimer</span>
          </button>

          <button
            onClick={onOpenEmergencyContacts}
            type="button"
            className="flex items-center space-x-2 min-h-11 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-md transition-all transform active:scale-95 border border-rose-400/30 focus-visible:ring-2 focus-visible:ring-white"
            aria-label="SOS Contacts"
          >
            <PhoneCall className="w-4 h-4" aria-hidden="true" />
            <span>SOS Contacts</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
