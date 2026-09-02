import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DisclaimerBanner({ onLearnMore }) {
  return (
    <aside
      aria-label="Safety Reminder"
      className="bg-amber-950/40 border-y border-amber-500/30 text-amber-200 px-4 py-2.5 sm:px-6"
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center space-x-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          <p className="leading-snug">
            <strong className="font-bold text-amber-300">Non-Diagnostic First-Aid Tool:</strong> SafeAid provides assistive first-aid guidance only. In severe emergencies, call <strong>112</strong> immediately.
          </p>
        </div>
        <button
          onClick={onLearnMore}
          className="text-xs text-amber-300 hover:text-amber-100 underline font-semibold ml-3 whitespace-nowrap hidden sm:inline-block focus-visible:ring-2 focus-visible:ring-amber-400"
          aria-label="Learn more about the non-diagnostic safety disclaimer"
        >
          Details
        </button>
      </div>
    </aside>
  );
}
