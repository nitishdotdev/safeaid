import React, { useState } from 'react';
import UrgencyBadge from './UrgencyBadge';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { 
  CheckSquare, 
  Square, 
  Ban, 
  AlertTriangle, 
  PhoneCall, 
  RotateCcw, 
  ShieldCheck,
  Printer,
  Hospital,
  ArrowRight,
  Languages,
  Loader2
} from 'lucide-react';

export default function GuidanceResult({ data, onNewAssessment, onOpenEmergencyContacts, onError }) {
  const [activeLang, setActiveLang] = useState('en');
  const [completedSteps, setCompletedSteps] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);
  
  // Cache translated language objects locally to avoid duplicate server requests
  const [translationsCache, setTranslationsCache] = useState({
    en: {
      situation_summary: data.situation_summary,
      immediate_actions: data.immediate_actions,
      do_not: data.do_not,
      warning_signs: data.warning_signs,
      seek_help: data.seek_help
    }
  });

  if (!data) return null;

  const { urgency, emergency_required } = data;

  // Handle language switch with server-side Gemini translation
  const handleLanguageChange = async (targetLangCode) => {
    if (targetLangCode === activeLang) return;

    if (translationsCache[targetLangCode]) {
      setActiveLang(targetLangCode);
      return;
    }

    setIsTranslating(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guidance: {
            situation_summary: data.situation_summary,
            immediate_actions: data.immediate_actions,
            do_not: data.do_not,
            warning_signs: data.warning_signs,
            seek_help: data.seek_help
          },
          targetLanguage: targetLangCode
        })
      });

      const result = await response.json();

      if (response.ok && result.success && result.data) {
        setTranslationsCache(prev => ({
          ...prev,
          [targetLangCode]: result.data
        }));
        setActiveLang(targetLangCode);
      } else {
        const errorMsg = result.error || 'Translation temporarily unavailable.';
        if (onError) onError(errorMsg);
      }
    } catch (err) {
      console.error('Translation network error:', err);
      if (onError) onError('Unable to connect to translation service.');
    } finally {
      setIsTranslating(false);
    }
  };

  // Get active guidance content (fallback to original English)
  const currentGuidance = translationsCache[activeLang] || translationsCache['en'] || {
    situation_summary: data.situation_summary,
    immediate_actions: data.immediate_actions,
    do_not: data.do_not,
    warning_signs: data.warning_signs,
    seek_help: data.seek_help
  };

  const toggleStep = (index) => {
    setCompletedSteps(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const isEmergency = emergency_required || urgency === 'EMERGENCY' || urgency === 'HIGH';

  return (
    <article
      aria-live="polite"
      className="space-y-6 animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      {/* 1. URGENCY BADGE */}
      <UrgencyBadge level={urgency} emergencyRequired={emergency_required} />

      {/* CRITICAL SOS BANNER */}
      {isEmergency && (
        <aside
          aria-label="Critical Emergency Alert"
          className="bg-red-950/90 border-2 border-red-500 rounded-2xl p-4 sm:p-5 shadow-xl shadow-red-950/70 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center space-x-3.5 text-red-100">
            <div className="w-10 h-10 rounded-xl bg-red-600/30 border border-red-400 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5 text-red-300" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-wide">
                Urgent Action Recommended
              </h2>
              <p className="text-xs text-red-200 mt-0.5">
                Dispatch or peer notification needed. Call 112 (India) or your campus emergency number immediately.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenEmergencyContacts}
            type="button"
            className="w-full sm:w-auto px-5 py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition-transform active:scale-95 whitespace-nowrap flex items-center justify-center space-x-2 border border-red-400/40 focus-visible:ring-2 focus-visible:ring-white"
            aria-label="View and dial emergency contacts"
          >
            <span>Dial SOS (112)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      )}

      {/* MAIN GUIDANCE CARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-6">
        
        {/* Top Header: Title & Language Selector */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-5 border-b border-slate-800 gap-3.5">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
              Emergency Action Protocol
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
              First-Aid & Hazard Guidance
            </h2>
          </div>

          {/* Language Selection Tabs */}
          <div
            role="tablist"
            aria-label="Select guidance language"
            className="flex items-center space-x-1 bg-slate-950 p-1.5 rounded-2xl border border-slate-800"
          >
            <Languages className="w-4 h-4 text-slate-400 ml-1 mr-1 shrink-0" aria-hidden="true" />
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isActive = activeLang === lang.code;
              return (
                <button
                  key={lang.code}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  disabled={isTranslating}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-rose-500 ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  } ${isTranslating ? 'opacity-60 cursor-wait' : ''}`}
                  aria-label={`Translate to ${lang.label}`}
                >
                  <span className="text-xs">{lang.flag}</span>
                  <span>{lang.native}</span>
                </button>
              );
            })}
            {isTranslating && (
              <Loader2 className="w-3.5 h-3.5 text-rose-400 animate-spin ml-1 mr-1" aria-label="Translating..." />
            )}
          </div>
        </div>

        {/* 2. SITUATION SUMMARY */}
        {currentGuidance.situation_summary && (
          <section aria-labelledby="section-summary" className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <h3 id="section-summary" className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block mb-1">
              Situation Assessment Summary
            </h3>
            <p className="text-sm text-slate-200 font-medium leading-relaxed">
              {currentGuidance.situation_summary}
            </p>
          </section>
        )}

        {/* 3. WHAT TO DO NOW (VISUALLY DOMINANT) */}
        <section aria-labelledby="section-what-to-do" className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              </div>
              <div>
                <h3 id="section-what-to-do" className="text-base font-black uppercase tracking-wide text-emerald-400">
                  WHAT TO DO NOW
                </h3>
                <p className="text-xs text-slate-400">Perform these steps in order</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
              Tap step to mark complete
            </span>
          </div>

          <div className="space-y-2.5" role="list">
            {currentGuidance.immediate_actions?.map((step, idx) => {
              const isChecked = !!completedSteps[idx];
              return (
                <div
                  key={idx}
                  role="listitem"
                  onClick={() => toggleStep(idx)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start space-x-3.5 select-none ${
                    isChecked
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-400 opacity-80'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-100 hover:bg-slate-850'
                  }`}
                >
                  <button
                    type="button"
                    className="mt-0.5 text-emerald-400 focus:outline-none shrink-0"
                    aria-label={isChecked ? `Mark step ${idx + 1} incomplete` : `Mark step ${idx + 1} completed`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-500" />
                    )}
                  </button>
                  <div className="text-sm leading-relaxed">
                    <span className={`font-mono font-black mr-2 ${isChecked ? 'text-slate-500' : 'text-emerald-400'}`}>
                      {idx + 1}.
                    </span>
                    <span className={isChecked ? 'line-through text-slate-400' : 'text-slate-100 font-medium'}>
                      {step}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4 & 5. TWO-COLUMN GRID: DON'T & WATCH FOR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* 4. DON'T (CRITICAL PROHIBITIONS) */}
          <section aria-labelledby="section-dont" className="p-4 sm:p-5 rounded-2xl bg-red-950/30 border border-red-500/40 text-red-100 space-y-2.5">
            <div className="flex items-center space-x-2 text-red-400">
              <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 id="section-dont" className="text-xs font-black uppercase tracking-wider">
                DON'T (Strictly Avoid)
              </h3>
            </div>
            <ul className="space-y-2 text-xs">
              {currentGuidance.do_not?.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-red-400 font-black shrink-0">✕</span>
                  <span className="text-slate-200 leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. WATCH FOR (WARNING SIGNS) */}
          <section aria-labelledby="section-watch-for" className="p-4 sm:p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-amber-100 space-y-2.5">
            <div className="flex items-center space-x-2 text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3 id="section-watch-for" className="text-xs font-black uppercase tracking-wider">
                WATCH FOR (Red Flags)
              </h3>
            </div>
            <ul className="space-y-2 text-xs">
              {currentGuidance.warning_signs?.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-amber-400 font-bold shrink-0">⚠</span>
                  <span className="text-slate-200 leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </section>

        </div>

        {/* 6. GET HELP (ESCALATION) */}
        {currentGuidance.seek_help && (
          <section aria-labelledby="section-get-help" className="p-4 rounded-2xl bg-sky-950/30 border border-sky-500/40 text-sky-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <Hospital className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 id="section-get-help" className="text-[10px] font-black uppercase tracking-widest text-sky-400 block">
                  GET HELP — When & Where
                </h3>
                <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
                  {currentGuidance.seek_help}
                </p>
              </div>
            </div>
            <button
              onClick={onOpenEmergencyContacts}
              type="button"
              className="w-full sm:w-auto px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold uppercase rounded-xl transition-colors shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Emergency Directory
            </button>
          </section>
        )}

        {/* NON-DIAGNOSTIC SAFETY FOOTER */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 text-center leading-relaxed">
          SafeAid provides assistive first-aid guidance only and does not replace medical diagnosis by a certified clinician.
        </div>

        {/* ACTION CONTROLS */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onNewAssessment}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-2 border border-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Assessment</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium flex items-center space-x-1.5 border border-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
              aria-label="Print guidance protocol"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onOpenEmergencyContacts}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black uppercase tracking-wider flex items-center space-x-2 shadow-md transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-white"
            >
              <PhoneCall className="w-4 h-4" />
              <span>SOS Contacts</span>
            </button>
          </div>
        </div>

      </div>
    </article>
  );
}
