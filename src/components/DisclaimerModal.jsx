import React, { useEffect, useRef } from 'react';
import { X, ShieldAlert, CheckCircle2, AlertOctagon } from 'lucide-react';

export default function DisclaimerModal({ isOpen, onClose }) {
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

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-transparent text-slate-100 backdrop:bg-black/80"
      aria-labelledby="disclaimer-modal-title"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2.5 text-rose-400">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <h2 id="disclaimer-modal-title" className="text-lg font-bold text-white">
              Medical & Safety Disclaimer
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
            aria-label="Close disclaimer modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-slate-300">
          <div className="p-4 bg-red-950/40 border border-red-500/40 rounded-2xl text-red-200 flex items-start space-x-3">
            <AlertOctagon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs leading-relaxed">
              <strong>Emergency Notice:</strong> If someone is unresponsive, experiencing severe bleeding, difficulty breathing, or serious head injury, call local emergency services immediately. In India, call <strong>112</strong>.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Scope of SafeAid:</h3>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Provides step-by-step guidance for basic non-invasive first-aid and hazard containment.</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Translates emergency protocols into local Indian and global languages for rapid understanding.</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong>Not a medical diagnosis:</strong> Visual and text analysis is assistive and cannot replace clinical assessment.</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Does not recommend prescription medications or invasive clinical procedures.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold uppercase rounded-xl border border-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            I Understand
          </button>
        </div>
      </div>
    </dialog>
  );
}
