import React from 'react';
import { Info } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const MedicalDisclaimer: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t, highContrast } = useAccessibility();

  if (compact) {
    return (
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 py-2 border-t border-slate-200">
        <Info className="w-3.5 h-3.5 flex-shrink-0 text-teal-600" />
        <span>{t.common.disclaimer}</span>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl flex items-start gap-3 my-4 border ${highContrast ? 'bg-white border-2 border-black text-black' : 'bg-teal-50/70 border-teal-200/60 text-teal-950'}`}>
      <Info className="w-5 h-5 flex-shrink-0 text-teal-700 mt-0.5" />
      <div className="text-sm space-y-1">
        <p className="font-semibold text-teal-900">
          Medical & Purpose Notice
        </p>
        <p className="text-teal-800/90 leading-relaxed">
          CogniCare is an AI-assisted cognitive engagement, daily routine, and cultural reminiscence platform designed to support elderly individuals and their caregivers. <strong>It does not diagnose, treat, prevent, or reverse dementia or any neurological condition.</strong> Activity metrics reflect engagement observations rather than clinical tests.
        </p>
      </div>
    </div>
  );
};
