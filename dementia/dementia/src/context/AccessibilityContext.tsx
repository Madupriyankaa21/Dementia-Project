import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTranslation, SupportedLanguage, translations } from '../lib/i18n';
import { speechService } from '../lib/audio/speech';
import { soundEffects } from '../lib/audio/soundEffects';

interface AccessibilityContextType {
  textSize: 'normal' | 'large' | 'xlarge';
  setTextSize: (size: 'normal' | 'large' | 'xlarge') => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  toggleHighContrast: () => void;
  darkMode: boolean;
  setDarkMode: (enabled: boolean) => void;
  toggleDarkMode: () => void;
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
  audioGuidance: boolean;
  setAudioGuidance: (enabled: boolean) => void;
  toggleAudioGuidance: () => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: typeof translations['en'];
  speak: (text: string) => Promise<void>;
  stopSpeaking: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [textSize, setTextSizeState] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [highContrast, setHighContrastState] = useState<boolean>(false);
  const [darkMode, setDarkModeState] = useState<boolean>(false);
  const [reducedMotion, setReducedMotionState] = useState<boolean>(false);
  const [audioGuidance, setAudioGuidanceState] = useState<boolean>(true);
  const [language, setLanguageState] = useState<SupportedLanguage>('en');

  // Load from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cognicare_a11y_prefs') || localStorage.getItem('smritiner_a11y_prefs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.textSize) setTextSizeState(parsed.textSize);
        if (typeof parsed.highContrast === 'boolean') setHighContrastState(parsed.highContrast);
        if (typeof parsed.darkMode === 'boolean') setDarkModeState(parsed.darkMode);
        if (typeof parsed.reducedMotion === 'boolean') setReducedMotionState(parsed.reducedMotion);
        if (typeof parsed.audioGuidance === 'boolean') setAudioGuidanceState(parsed.audioGuidance);
        if (parsed.language) setLanguageState(parsed.language);
      }
    } catch {}
  }, []);

  const savePrefs = (updates: any) => {
    try {
      const current = {
        textSize,
        highContrast,
        darkMode,
        reducedMotion,
        audioGuidance,
        language,
        ...updates,
      };
      localStorage.setItem('cognicare_a11y_prefs', JSON.stringify(current));
    } catch {}
  };

  const setTextSize = (size: 'normal' | 'large' | 'xlarge') => {
    setTextSizeState(size);
    savePrefs({ textSize: size });
  };

  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
    savePrefs({ highContrast: enabled });
  };

  const toggleHighContrast = () => {
    setHighContrast(!highContrast);
  };

  const setDarkMode = (enabled: boolean) => {
    setDarkModeState(enabled);
    savePrefs({ darkMode: enabled });
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const setReducedMotion = (enabled: boolean) => {
    setReducedMotionState(enabled);
    savePrefs({ reducedMotion: enabled });
  };

  const setAudioGuidance = (enabled: boolean) => {
    setAudioGuidanceState(enabled);
    speechService.setEnabled(enabled);
    soundEffects.setMuted(!enabled);
    savePrefs({ audioGuidance: enabled });
  };

  const toggleAudioGuidance = () => {
    setAudioGuidance(!audioGuidance);
  };

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    savePrefs({ language: lang });
  };

  const t = getTranslation(language);

  const speak = async (text: string) => {
    if (!audioGuidance) return;
    await speechService.speak(text, language, textSize === 'xlarge' ? 0.85 : 0.95);
  };

  const stopSpeaking = () => {
    speechService.stop();
  };

  // Sync classes on root html document
  useEffect(() => {
    const root = document.documentElement;

    // Dark mode
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // High contrast
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Font size
    if (textSize === 'xlarge') {
      root.classList.add('text-xlarge');
      root.classList.remove('text-large', 'text-normal');
    } else if (textSize === 'large') {
      root.classList.add('text-large');
      root.classList.remove('text-xlarge', 'text-normal');
    } else {
      root.classList.add('text-normal');
      root.classList.remove('text-large', 'text-xlarge');
    }
  }, [darkMode, highContrast, textSize]);

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        highContrast,
        setHighContrast,
        toggleHighContrast,
        darkMode,
        setDarkMode,
        toggleDarkMode,
        reducedMotion,
        setReducedMotion,
        audioGuidance,
        setAudioGuidance,
        toggleAudioGuidance,
        language,
        setLanguage,
        t,
        speak,
        stopSpeaking,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};
