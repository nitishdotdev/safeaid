import React, { useState } from 'react';
import Header from './components/Header';
import DisclaimerBanner from './components/DisclaimerBanner';
import DisclaimerModal from './components/DisclaimerModal';
import EmergencyContactsDrawer from './components/EmergencyContactsDrawer';
import TriageForm from './components/TriageForm';
import GuidanceResult from './components/GuidanceResult';
import Toast from './components/Toast';
import { EMERGENCY_CONTACTS, CAMPUS_CONTACT_GUIDANCE } from './constants/emergencyContacts';
import { detectsEmergency, EMERGENCY_MESSAGE } from '../shared/limits.js';
import { MOCK_DEMOS } from './constants/mockDemos';
import { 
  Shield, 
  Activity, 
  Sparkles, 
  PhoneCall, 
  AlertTriangle,
  Ambulance
} from 'lucide-react';

const CONTACT_ICONS = {
  emergency_services: Ambulance
};

export default function App() {
  // Application State
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMimeType, setImageMimeType] = useState(null);
  
  const [escalation, setEscalation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [guidanceData, setGuidanceData] = useState(null);
  const [apiError, setApiError] = useState(null);
  // True only when the displayed result is a pre-written sample, not a live AI assessment
  const [isDemo, setIsDemo] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'error' });

  // Modal Dialogs
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [isContactsOpen, setIsContactsOpen] = useState(false);

  // Handle Image Selection
  const handleImageSelected = (base64, mimeType) => {
    setImageBase64(base64);
    setImageMimeType(mimeType);
  };

  const handleClearImage = () => {
    setImageBase64(null);
    setImageMimeType(null);
  };

  // Reset Assessment
  const handleReset = () => {
    setEscalation(false);
    setCategory('');
    setDescription('');
    setImageBase64(null);
    setImageMimeType(null);
    setGuidanceData(null);
    setApiError(null);
    setIsDemo(false);
  };

  // Load Preset Demo Scenario
  const handleLoadDemo = (demo) => {
    if (isLoading) return;
    setEscalation(false);
    setCategory(demo.category);
    setDescription(demo.description);
    setImageBase64(null);
    setImageMimeType(null);
    setGuidanceData(demo.data);
    setApiError(null);
    setIsDemo(true);
    setToast({
      message: `Loaded "${demo.label}" scenario for evaluation.`,
      type: 'info'
    });
  };

  // Submit Emergency Guidance Request
  const handleSubmit = async () => {
    if (isLoading) return;
    // 1. Validate Input
    if (!description.trim() && !category && !imageBase64) {
      setToast({
        message: 'Please provide a situation description, select a category, or attach an image.',
        type: 'error'
      });
      return;
    }

    const emergency = detectsEmergency(description);
    setEscalation(emergency);
    if (emergency) {
      setApiError(null);
      return;
    }
    setIsLoading(true);
    setGuidanceData(null);
    setApiError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        signal: AbortSignal.timeout(20_000),
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category,
          description: description.trim(),
          imageBase64,
          imageMimeType
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errorMsg = result.error || 'Server encountered an issue generating emergency guidance.';
        
        setApiError({
          title: 'Analysis unavailable',
          message: errorMsg
        });
      } else if (result.escalation) {
        setEscalation(true);
      } else {
        setIsDemo(false);
        setGuidanceData(result.data);
      }
    } catch {
      setApiError({
        title: 'Connection Issue',
        message: 'Unable to reach the SafeAid server. If someone is in danger, call emergency services now: 112 in India, or your local emergency number elsewhere.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div itemScope itemType="https://schema.org/WebApplication" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-rose-500 selection:text-white">
      {/* Skip to Main Content Accessibility Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-rose-600 focus:text-white focus:font-bold focus:rounded-xl focus:shadow-xl focus:outline-none"
      >
        Skip to main content
      </a>

      {/* 1. Global Header */}
      <Header
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
        onOpenEmergencyContacts={() => setIsContactsOpen(true)}
      />

      {/* 2. Persistent Safety Disclaimer Banner */}
      <DisclaimerBanner onLearnMore={() => setIsDisclaimerOpen(true)} />

      {/* Main Landmark */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 focus:outline-none">
        
        {escalation && (
          <aside role="alert" className="max-w-3xl mx-auto rounded-2xl border border-red-500 bg-red-950 p-4 text-white">
            <h2 className="font-bold">Possible emergency</h2>
            <p>{EMERGENCY_MESSAGE}</p>
            <a className="inline-block py-2 underline" href="tel:112">Call 112 (India)</a>
          </aside>
        )}
        {guidanceData && <h1 className="sr-only">SafeAid guidance</h1>}
        {/* Hero Section */}
        {!guidanceData && (
          <section aria-labelledby="hero-title" className="text-center max-w-3xl mx-auto pt-2 pb-2 space-y-3">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
              <span>Campus First-Aid & Emergency Safety</span>
            </div>

            <h1 id="hero-title" className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Rapid, structured guidance during <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-red-400 to-amber-300">campus emergencies.</span>
            </h1>

            <p itemProp="description" className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              Describe the incident or upload an image. Gemini can offer general first-aid information. Photos provide limited context. Call emergency services immediately if anyone is in danger.
            </p>

            {/* Quick Test Scenarios */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Sample test scenarios">
              <span className="text-xs text-slate-400 font-medium mr-1">Quick Scenarios:</span>
              {MOCK_DEMOS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleLoadDemo(demo)}
                  disabled={isLoading}
                  className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1.5 focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <Activity className="w-3 h-3 text-rose-400" aria-hidden="true" />
                  <span>{demo.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* API Error Alert */}
        {apiError && !guidanceData && (
          <aside
            role="alert"
            aria-live="assertive"
            className="max-w-3xl mx-auto p-5 rounded-2xl bg-red-950/40 border border-red-500/50 text-red-200 space-y-3 animate-in fade-in"
          >
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-white">{apiError.title}</h2>
                <p className="text-xs text-red-200 mt-1 leading-relaxed">{apiError.message}</p>
              </div>
            </div>
            {(
              <div className="pt-2 flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setApiError(null)}
                  className="text-xs text-slate-400 hover:text-slate-200 underline focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  Dismiss
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Form OR Guidance Results */}
        {!guidanceData ? (
          <div className="max-w-3xl mx-auto">
            <TriageForm
              category={category}
              onSelectCategory={setCategory}
              description={description}
              setDescription={setDescription}
              imageBase64={imageBase64}
              imageMimeType={imageMimeType}
              onImageSelected={handleImageSelected}
              onClearImage={handleClearImage}
              onSubmit={handleSubmit}
              onReset={handleReset}
              isLoading={isLoading}
              onError={(msg) => setToast({ message: msg, type: 'error' })}
            />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {isDemo && (
              <aside role="note" aria-label="Sample scenario notice" className="mb-4 p-4 rounded-2xl bg-amber-950/50 border border-amber-500/50 text-amber-100 text-xs leading-relaxed">
                <strong className="font-black uppercase tracking-wide">Sample scenario</strong>: this is a pre-written example, not generated for your situation. It is not a medical assessment. For a real situation, start a new assessment or call local emergency services if anyone is in danger.
              </aside>
            )}
            <GuidanceResult
              data={guidanceData}
              onNewAssessment={handleReset}
              onOpenEmergencyContacts={() => setIsContactsOpen(true)}
              onError={(msg) => setToast({ message: msg, type: 'error' })}
            />
          </div>
        )}

        {/* Campus Emergency Contacts Section */}
        <section aria-labelledby="contacts-heading" className="mt-12 pt-8 border-t border-slate-850">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 id="contacts-heading" className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
                <PhoneCall className="w-4 h-4 text-rose-400" aria-hidden="true" />
                <span>Emergency Contacts</span>
              </h2>
              <p className="text-xs text-slate-400">Tap-to-call emergency lines</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="list">
            {EMERGENCY_CONTACTS.map((c) => {
              const IconComponent = CONTACT_ICONS[c.id] || PhoneCall;
              return (
                <div
                  key={c.id}
                  role="listitem"
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                        {c.badge}
                      </span>
                      <IconComponent className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">{c.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{c.role}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-200">
                      {c.phone}
                    </span>
                    <a
                      href={`tel:${c.rawPhone}`}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-lg border border-slate-700 transition-colors flex items-center space-x-1 focus-visible:ring-2 focus-visible:ring-rose-500"
                      aria-label={`Call ${c.name} at ${c.phone}`}
                    >
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-slate-400 leading-relaxed">{CAMPUS_CONTACT_GUIDANCE}</p>
        </section>

      </main>

      {/* Global Footer */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-400">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-rose-500" aria-hidden="true" />
            <span className="font-bold text-slate-400">SafeAid</span>
            <span>— Google Prompt-Wars 2026</span>
          </div>
          <nav aria-label="Information" className="flex flex-wrap justify-center gap-3 text-slate-300">
            <a className="underline" href="/how-it-works">How it works</a>
            <a className="underline" href="/faq">FAQ</a>
            <a className="underline" href="/about.html">About and limitations</a>
            <a className="underline" href="/emergency-contacts.html">Emergency contacts</a>
            <a className="underline" href="/privacy.html">Privacy</a>
          </nav>
          <p className="text-[11px] text-slate-400">
            Assistive non-diagnostic first-aid companion powered by Google Gemini.
          </p>
        </div>
      </footer>

      {/* Modals & Toasts */}
      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />

      <EmergencyContactsDrawer
        isOpen={isContactsOpen}
        onClose={() => setIsContactsOpen(false)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'error' })}
      />
    </div>
  );
}
