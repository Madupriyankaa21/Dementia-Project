import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface BackButtonProps {
  fallbackTo?: string;
  fallbackPath?: string;
  label?: string;
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({ 
  fallbackTo, 
  fallbackPath,
  label, 
  className = '' 
}) => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { t, highContrast } = useAccessibility();

  const handleBack = () => {
    soundEffects.playTap();
    const target = fallbackTo || fallbackPath;
    if (window.history.length > 2) {
      navigate(-1);
    } else if (target) {
      navigate(target);
    } else {
      navigate(role === 'caregiver' ? '/caregiver' : '/patient');
    }
  };

  const displayText = label || t.common.back;

  return (
    <div className={`mb-4 flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleBack}
        aria-label={`Go back - ${displayText}`}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm transition-all shadow-sm cursor-pointer border ${
          highContrast
            ? 'bg-black text-white border-white hover:bg-zinc-800'
            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-teal-700 dark:hover:text-teal-400 hover:border-teal-300'
        }`}
      >
        <ArrowLeft className="w-5 h-5 flex-shrink-0" />
        <span>{displayText}</span>
      </button>
    </div>
  );
};
