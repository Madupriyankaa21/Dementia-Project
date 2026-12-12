import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Volume2, 
  ShieldCheck, 
  Eye, 
  Sliders
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { SupportedLanguage } from '../lib/i18n';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, refreshPatientProfile } = useAuth();
  const { 
    textSize, 
    setTextSize, 
    highContrast, 
    toggleHighContrast, 
    audioGuidance, 
    toggleAudioGuidance, 
    language,
    setLanguage, 
    speak 
  } = useAccessibility();

  const [step, setStep] = useState<number>(1);
  const totalSteps = 4;

  // Form states
  const [preferredName, setPreferredName] = useState<string>(currentUser?.display_name || 'Elder Friend');
  const [selectedState, setSelectedState] = useState<string>('Assam');
  const [selectedLanguage, setSelectedLanguageState] = useState<SupportedLanguage>('as');
  const [interests, setInterests] = useState<string[]>(['Folk Music', 'Tea Gardens', 'Festivals']);
  const [consentAnalytics, setConsentAnalytics] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    if (!currentUser) return;
    setIsSubmitting(true);
    try {
      setLanguage(selectedLanguage);

      await repo.updatePatientProfile(currentUser.id, {
        preferred_name: preferredName,
        onboarding_completed: true,
        cultural_preferences: {
          state: selectedState,
          music: interests.includes('Folk Music'),
          festivals: ['Bihu', 'Festivals'],
          interests,
        },
        accessibility_preferences: {
          textSize,
          highContrast,
          reducedMotion: false,
          audioGuidance,
          speechRate: 0.9,
        },
        consent_settings: {
          shareAnalyticsWithCaregiver: consentAnalytics,
          enableAdaptiveDifficulty: true,
          allowGentleReminders: true,
          visionExperimentOptIn: false,
        },
      });

      await refreshPatientProfile();
      speak(`Welcome, ${preferredName}! Your personalized companion is ready.`);
      navigate('/patient');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <BackButton fallbackPath="/" label="Back to Home" />

      <div className={`p-8 sm:p-12 rounded-3xl border shadow-elderly space-y-8 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-white dark:bg-slate-900 border-teal-100 dark:border-slate-800 text-slate-800 dark:text-slate-100'
      }`}>
        
        {/* Progress Dots */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Step {step} of {totalSteps}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                className={`h-2.5 rounded-full transition-all ${
                  step === s ? 'w-8 bg-teal-600' : step > s ? 'w-2.5 bg-emerald-500' : 'w-2.5 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: PREFERRED NAME */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-2 text-center sm:text-left">
              <h1 className="text-3xl font-extrabold font-serif text-teal-950">
                What should we call you?
              </h1>
              <p className="text-base text-slate-600">
                A warm family nickname or preferred name makes our reminders and activities feel right at home.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Your Preferred Name / Nickname
              </label>
              <input
                type="text"
                value={preferredName}
                onChange={e => setPreferredName(e.target.value)}
                placeholder={language === 'en' ? 'e.g. Bhaben Baruah (Deuta)' : 'e.g. Bhaben Baruah (দেউতা / Deuta)'}
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-300 font-bold text-xl text-slate-900 focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              />
            </div>
          </div>
        )}

        {/* STEP 2: CULTURAL STATE & LANGUAGE */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-2 text-center sm:text-left">
              <h2 className="text-3xl font-extrabold font-serif text-teal-950">
                Homeland & Regional Language
              </h2>
              <p className="text-base text-slate-600">
                We personalize cultural trivia, folk music, and quizzes to your homeland.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Northeast State
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['Assam', 'Meghalaya', 'Manipur', 'Nagaland', 'Mizoram', 'Arunachal Pradesh', 'Tripura', 'Sikkim'].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSelectedState(st)}
                      className={`p-3 rounded-2xl border-2 font-bold text-sm text-center transition-all cursor-pointer ${
                        selectedState === st
                          ? 'bg-teal-50 border-teal-600 text-teal-900 shadow-soft'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Preferred Language
                </label>
                <select
                  value={selectedLanguage}
                  onChange={e => setSelectedLanguageState(e.target.value as any)}
                  className="w-full px-5 py-3.5 rounded-2xl border border-slate-300 font-bold text-slate-800"
                >
                  <option value="as">Assamese</option>
                  <option value="en">English</option>
                  <option value="mni">Manipuri</option>
                  <option value="kha">Khasi</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: FAMILIAR INTERESTS & REMINISCENCE TOPICS */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-2 text-center sm:text-left">
              <h2 className="text-3xl font-extrabold font-serif text-teal-950">
                Cherished Interests & Memories
              </h2>
              <p className="text-base text-slate-600">
                Choose the themes that bring back fond memories and feelings of joy.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: 'Folk Music', icon: '🎺', label: 'Bihu & Folk Songs' },
                { id: 'Tea Gardens', icon: '🍃', label: 'Tea Heritage' },
                { id: 'Festivals', icon: '🎉', label: 'Community Festivals' },
                { id: 'Handloom', icon: '🧵', label: 'Traditional Weaving' },
                { id: 'Nature', icon: '🏞️', label: 'Rivers & Mountains' },
                { id: 'Cooking', icon: '🍲', label: 'Traditional Pithas & Food' },
              ].map(item => {
                const isSelected = interests.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleInterest(item.id)}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-soft ring-2 ring-amber-400'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-3xl select-none">{item.icon}</span>
                    <span className="font-bold text-sm">{item.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-amber-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: ACCESSIBILITY & CONSENT */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-2 text-center sm:text-left">
              <h2 className="text-3xl font-extrabold font-serif text-teal-950">
                Accessibility & Privacy Comfort
              </h2>
              <p className="text-base text-slate-600">
                Tailor the screen to your visual comfort and review consent.
              </p>
            </div>

            {/* Accessibility Quick Toggles */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Text Size</h4>
                  <p className="text-xs text-slate-500">Scale all text for easy reading</p>
                </div>
                <div className="flex gap-2">
                  {(['normal', 'large', 'xlarge'] as const).map(sz => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setTextSize(sz)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs uppercase cursor-pointer ${
                        textSize === sz ? 'bg-teal-600 text-white shadow-soft' : 'bg-white text-slate-700 border'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Voice Reading Guidance</h4>
                  <p className="text-xs text-slate-500">Read questions and reminders aloud</p>
                </div>
                <button
                  type="button"
                  onClick={toggleAudioGuidance}
                  className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer ${
                    audioGuidance ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {audioGuidance ? 'Enabled' : 'Muted'}
                </button>
              </div>

              {/* Consent Notice under DPDP Act 2023 */}
              <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 text-xs text-teal-950 space-y-2">
                <div className="font-bold flex items-center gap-1.5 text-teal-900">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  Informed Consent (DPDP Act 2023)
                </div>
                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consentAnalytics}
                    onChange={e => setConsentAnalytics(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-teal-600 focus:ring-teal-500"
                  />
                  <span>
                    I consent to sharing session telemetry and routine completion summaries with my authorized caregiver to assist in my care.
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          {step > 1 ? (
            <AccessibleButton
              variant="outline"
              size="md"
              onClick={handleBack}
              icon={<ArrowLeft className="w-4 h-4" />}
            >
              Previous
            </AccessibleButton>
          ) : <div />}

          <AccessibleButton
            variant="primary"
            size="lg"
            onClick={handleNext}
            disabled={isSubmitting}
            icon={<ArrowRight className="w-5 h-5" />}
          >
            {step === totalSteps ? (isSubmitting ? 'Finalizing...' : 'Complete & Open Companion') : 'Continue'}
          </AccessibleButton>
        </div>

      </div>
    </div>
  );
};
