import React from 'react';
import { QUICK_CATEGORIES } from '../constants/categories';
import { Activity, Flame, Droplet, Footprints, FlaskConical, HelpCircle } from 'lucide-react';

const ICON_MAP = {
  Activity,
  Flame,
  Droplet,
  Footprints,
  FlaskConical,
  HelpCircle
};

export default function QuickCategoryChips({ selectedCategory, onSelectCategory }) {
  return (
    <fieldset className="border-0 p-0 m-0">
      <legend className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
        1. Select Incident Category <span className="text-slate-500 font-normal lowercase">(optional quick-start)</span>
      </legend>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
        {QUICK_CATEGORIES.map((cat) => {
          const IconComponent = ICON_MAP[cat.icon] || HelpCircle;
          const isSelected = selectedCategory === cat.label;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? '' : cat.label, cat.starterPrompt)}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-150 min-h-[74px] focus-visible:ring-2 focus-visible:ring-rose-500 ${
                isSelected
                  ? 'bg-rose-950/60 border-rose-500 text-rose-200 shadow-md ring-1 ring-rose-500'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850 hover:text-white'
              }`}
              aria-pressed={isSelected}
              aria-label={`Category: ${cat.label} - ${cat.description}`}
            >
              <IconComponent
                className={`w-5 h-5 mb-1.5 transition-transform ${
                  isSelected ? 'text-rose-400 scale-110' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="text-xs font-bold leading-tight">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
