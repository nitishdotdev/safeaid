import React from 'react';
import QuickCategoryChips from './QuickCategoryChips';
import ImageUploader from './ImageUploader';
import { Send, Loader2, Sparkles, RefreshCw } from 'lucide-react';

export default function TriageForm({
  category,
  onSelectCategory,
  description,
  setDescription,
  imageBase64,
  imageMimeType,
  onImageSelected,
  onClearImage,
  onSubmit,
  onReset,
  isLoading,
  onError
}) {
  const isFormValid = (category || description.trim().length > 0 || imageBase64) && !isLoading;

  return (
    <section aria-labelledby="triage-heading" className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl">
      <h2 id="triage-heading" className="sr-only">
        Emergency Situation Assessment Form
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isFormValid) onSubmit();
        }}
        className="space-y-6"
      >
        {/* 1. Quick Category Chips */}
        <QuickCategoryChips
          selectedCategory={category}
          onSelectCategory={(catLabel, starterPrompt) => {
            onSelectCategory(catLabel);
            if (catLabel && !description) {
              setDescription(starterPrompt);
            }
          }}
        />

        {/* 2. Text Input Description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="incident-description" className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              2. Describe the Situation or Symptoms
            </label>
            <span className="text-[11px] text-slate-400 font-mono" aria-label={`${description.length} out of 1000 characters`}>
              {description.length}/1000
            </span>
          </div>
          <textarea
            id="incident-description"
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="E.g., Second-degree steam burn on right forearm in chemistry lab, skin is red and blistered, no chemical contact..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all resize-none"
            aria-describedby="desc-hint"
          />
          <p id="desc-hint" className="sr-only">
            Enter physical symptoms, visible hazards, or incident context
          </p>
        </div>

        {/* 3. Image Uploader */}
        <ImageUploader
          imageBase64={imageBase64}
          imageMimeType={imageMimeType}
          onImageSelected={onImageSelected}
          onClearImage={onClearImage}
          onError={onError}
        />

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="submit"
            disabled={!isFormValid}
            className={`w-full sm:flex-1 py-4 px-6 rounded-2xl font-bold text-sm tracking-wide uppercase transition-all duration-150 flex items-center justify-center space-x-2.5 shadow-lg focus-visible:ring-2 focus-visible:ring-white ${
              isFormValid
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/50 transform active:scale-[0.98]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Analyzing Emergency Protocol...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-rose-300" aria-hidden="true" />
                <span>Get Immediate Guidance</span>
              </>
            )}
          </button>

          {(category || description || imageBase64) && (
            <button
              type="button"
              onClick={onReset}
              disabled={isLoading}
              className="w-full sm:w-auto px-5 py-4 rounded-2xl font-bold text-xs uppercase tracking-wider text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 border border-slate-700 transition-colors flex items-center justify-center space-x-1.5 focus-visible:ring-2 focus-visible:ring-rose-500"
              aria-label="Reset form inputs"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
