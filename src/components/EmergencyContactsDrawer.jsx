import React, { useState, useEffect, useRef } from 'react';
import { X, Phone, PhoneCall, Copy, Check, AlertTriangle, Ambulance } from 'lucide-react';
import { EMERGENCY_CONTACTS, CAMPUS_CONTACT_GUIDANCE } from '../constants/emergencyContacts';

const ROLE_ICONS = {
  emergency_services: Ambulance
};

export default function EmergencyContactsDrawer({ isOpen, onClose }) {
  const [copiedId, setCopiedId] = useState(null);

  const dialogRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = async (id, phone) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-transparent text-slate-100 backdrop:bg-black/80"
      aria-labelledby="emergency-contacts-title"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2.5 text-rose-400">
            <PhoneCall className="w-5 h-5" aria-hidden="true" />
            <h2 id="emergency-contacts-title" className="text-lg font-bold text-white">
              Emergency Contacts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
            aria-label="Close emergency contacts modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* National 112 Banner */}
        <div className="mt-4 p-4 bg-red-950/60 border border-red-500/50 rounded-2xl flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-black uppercase text-red-200">Emergency Number 112 (India only)</p>
              <p className="text-[11px] text-red-300">Police, fire and ambulance. Not valid outside India.</p>
            </div>
          </div>
          <a
            href="tel:112"
            className="min-h-11 justify-center px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center space-x-1.5 shadow-md shadow-red-950/60 transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-white shrink-0"
            aria-label="Call 112 in India"
          >
            <Phone className="w-3.5 h-3.5 fill-white" />
            <span>Call 112</span>
          </a>
        </div>

        {/* Directory Cards */}
        <div className="mt-4 space-y-3" role="list">
          {EMERGENCY_CONTACTS.map((contact) => {
            const IconComponent = ROLE_ICONS[contact.id] || Phone;
            return (
              <div
                key={contact.id}
                role="listitem"
                className={`p-4 rounded-2xl border ${contact.color} transition-all`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-950/80 border border-slate-700/60 flex items-center justify-center shrink-0 mt-0.5">
                      <IconComponent className="w-4 h-4 text-white" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{contact.name}</h3>
                      <p className="text-xs text-slate-300 font-medium">{contact.role}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-950/80 border border-slate-700/50">
                        {contact.badge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Call & Copy Actions */}
                <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-200">
                    {contact.phone}
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(contact.id, contact.rawPhone)}
                      className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-950/80 hover:bg-slate-950 border border-slate-800 text-xs flex items-center transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
                      title="Copy phone number"
                      aria-label={`Copy phone number for ${contact.name}`}
                    >
                      {copiedId === contact.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <a
                      href={`tel:${contact.rawPhone}`}
                      className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-sm transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-rose-500"
                      aria-label={`Call ${contact.name} at ${contact.phone}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-slate-400 leading-relaxed">{CAMPUS_CONTACT_GUIDANCE}</p>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold uppercase rounded-xl border border-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}
