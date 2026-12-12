import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface AccessibleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'gentle';
  size?: 'md' | 'lg' | 'xl';
  readAloudText?: string;
  icon?: React.ReactNode;
}

export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  children,
  variant = 'primary',
  size = 'lg',
  readAloudText,
  icon,
  className = '',
  onClick,
  onFocus,
  ...props
}) => {
  const { speak, highContrast } = useAccessibility();

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (readAloudText) {
      speak(readAloudText);
    }
    onFocus?.(e);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundEffects.playTap();
    onClick?.(e);
  };

  // Base sizing with generous touch target
  const sizeClasses = {
    md: 'min-h-[48px] px-5 py-2.5 text-base rounded-xl font-medium',
    lg: 'min-h-[56px] px-7 py-3.5 text-lg rounded-2xl font-semibold',
    xl: 'min-h-[68px] px-9 py-4 text-xl rounded-3xl font-bold shadow-md',
  }[size];

  // Colors tailored for contrast and clarity
  let variantClasses = '';
  if (highContrast) {
    variantClasses = variant === 'outline'
      ? 'border-2 border-black bg-white text-black hover:bg-slate-100'
      : 'bg-black text-white hover:bg-slate-800 border-2 border-black';
  } else {
    variantClasses = {
      primary: 'bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white shadow-soft transition-all duration-150',
      secondary: 'bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 transition-all duration-150',
      accent: 'bg-amber-600 hover:bg-amber-700 text-white shadow-soft transition-all duration-150',
      outline: 'bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-300 hover:border-slate-400',
      gentle: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft transition-all duration-150',
    }[variant];
  }

  return (
    <button
      onClick={handleClick}
      onFocus={handleFocus}
      className={`touch-target-elderly inline-flex items-center justify-center gap-3 transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {icon && <span className="flex-shrink-0 text-current">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
