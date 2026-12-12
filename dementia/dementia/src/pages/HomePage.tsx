import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Heart, 
  Brain, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  Smile, 
  Lock,
  Globe2,
  Accessibility,
  Laptop,
  Gamepad2,
  Users2,
  Camera,
  Activity,
  Compass,
  Clock
} from 'lucide-react';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { MedicalDisclaimer } from '../components/common/MedicalDisclaimer';
import { useAccessibility } from '../context/AccessibilityContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t, highContrast } = useAccessibility();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-20">
      
      {/* ===================== HERO SECTION ===================== */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-4 animate-in fade-in">
        
        {/* Clean CogniCare Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 text-xs sm:text-sm font-bold shadow-xs">
          <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{t.hero.badge}</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white font-serif leading-[1.15]">
          Cogni<span className="text-teal-600 dark:text-teal-400">Care</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-200 max-w-3xl mx-auto font-serif">
          {t.hero.subtitle}
        </p>

        {/* Description */}
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-normal">
          "{t.hero.description}"
        </p>

        {/* Two Main Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <AccessibleButton
            variant="primary"
            size="xl"
            onClick={() => navigate('/auth')}
            icon={<Smile className="w-6 h-6" />}
            className="w-full sm:w-auto px-8 py-4 bg-teal-600 hover:bg-teal-700 text-white shadow-card"
          >
            {t.hero.enterPatientPortal}
          </AccessibleButton>

          <AccessibleButton
            variant="outline"
            size="xl"
            onClick={() => navigate('/caregiver/auth')}
            icon={<Users2 className="w-6 h-6 text-teal-600 dark:text-teal-400" />}
            className="w-full sm:w-auto px-8 py-4 dark:border-slate-700 dark:text-slate-200"
          >
            {t.hero.caregiverLogin}
          </AccessibleButton>
        </div>

        {/* Short Medical Disclaimer */}
        <div className="max-w-2xl mx-auto pt-2">
          <MedicalDisclaimer compact />
        </div>
      </section>

      {/* ===================== PART 3: NEW LOGIN PAGE FEATURE CARDS (6 Cards) ===================== */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold font-serif text-slate-900 dark:text-white">
            Comprehensive Dementia Support Modules
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Holistic, elderly-friendly care integrating cognitive stimulation, reminiscence therapy, and caregiver coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Personalized Cognitive Games */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card hover:border-teal-300 dark:hover:border-teal-700 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                <Gamepad2 className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white font-serif">
                {t.featureCards.card1Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.featureCards.card1Desc}
              </p>
            </div>
            <div className="pt-2 text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
              <span>Adaptive Difficulty Scaling</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 2: AI Personalized Memory Assistance */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card hover:border-rose-300 dark:hover:border-rose-700 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                <Camera className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white font-serif">
                {t.featureCards.card2Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.featureCards.card2Desc}
              </p>
            </div>
            <div className="pt-2 text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <span>3-Stage Caregiver Hints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 3: Caregiver Support */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card hover:border-amber-300 dark:hover:border-amber-700 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                <Users2 className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white font-serif">
                {t.featureCards.card3Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.featureCards.card3Desc}
              </p>
            </div>
            <div className="pt-2 text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <span>Dedicated Patient Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 4: Patient Progress Tracking */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card hover:border-emerald-300 dark:hover:border-emerald-700 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white font-serif">
                {t.featureCards.card4Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.featureCards.card4Desc}
              </p>
            </div>
            <div className="pt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <span>PDF Telemetry Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 5: Northeast Heritage and Culture */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white font-serif">
                {t.featureCards.card5Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.featureCards.card5Desc}
              </p>
            </div>
            <div className="pt-2 text-xs font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
              <span>8 Northeast States Explored</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 6: Reminders and Daily Assistance */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft hover:shadow-card hover:border-purple-300 dark:hover:border-purple-700 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white font-serif">
                {t.featureCards.card6Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.featureCards.card6Desc}
              </p>
            </div>
            <div className="pt-2 text-xs font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1">
              <span>Care Routine Reminders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>
      </section>

      {/* ===================== PART 4: HOW COGNICARE WORKS (Numbered Cards 01-02-03 with Arrows) ===================== */}
      <section className="space-y-8 pt-4">
        <div className="text-center space-y-2">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-slate-900 dark:text-white">
            {t.howItWorks.title}
          </h2>
          <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
            "{t.howItWorks.subtitle}"
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          
          {/* Card 01: Connect */}
          <div className="p-8 rounded-4xl bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-800 shadow-soft flex flex-col justify-between space-y-6 relative group hover:border-teal-400 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black font-serif text-teal-600/30 dark:text-teal-400/20 group-hover:text-teal-600 transition-colors">
                  {t.howItWorks.step1Num}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center shadow-xs">
                  <Laptop className="w-6 h-6" />
                </div>
              </div>

              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
                {t.howItWorks.step1Title}
              </h3>

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                {t.howItWorks.step1Desc}
              </p>
            </div>

            <div className="pt-2 text-xs font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1">
              <span>Personalized Setup</span>
            </div>
          </div>

          {/* Desktop Arrow 1 -> 2 */}
          <div className="hidden md:flex absolute top-1/2 left-[32%] -translate-y-1/2 z-20 pointer-events-none">
            <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-lg -ml-5">
              <ArrowRight className="w-5 h-5" />
            </div>
          </div>

          {/* Card 02: Engage */}
          <div className="p-8 rounded-4xl bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-800 shadow-soft flex flex-col justify-between space-y-6 relative group hover:border-teal-400 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black font-serif text-teal-600/30 dark:text-teal-400/20 group-hover:text-teal-600 transition-colors">
                  {t.howItWorks.step2Num}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center shadow-xs">
                  <Gamepad2 className="w-6 h-6" />
                </div>
              </div>

              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
                {t.howItWorks.step2Title}
              </h3>

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                {t.howItWorks.step2Desc}
              </p>
            </div>

            <div className="pt-2 text-xs font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1">
              <span>Stimulating & Gentle</span>
            </div>
          </div>

          {/* Desktop Arrow 2 -> 3 */}
          <div className="hidden md:flex absolute top-1/2 left-[66%] -translate-y-1/2 z-20 pointer-events-none">
            <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-lg -ml-5">
              <ArrowRight className="w-5 h-5" />
            </div>
          </div>

          {/* Card 03: Support */}
          <div className="p-8 rounded-4xl bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-800 shadow-soft flex flex-col justify-between space-y-6 relative group hover:border-teal-400 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-black font-serif text-teal-600/30 dark:text-teal-400/20 group-hover:text-teal-600 transition-colors">
                  {t.howItWorks.step3Num}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center shadow-xs">
                  <Users2 className="w-6 h-6" />
                </div>
              </div>

              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
                {t.howItWorks.step3Title}
              </h3>

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                {t.howItWorks.step3Desc}
              </p>
            </div>

            <div className="pt-2 text-xs font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1">
              <span>Evidence-Based Insights</span>
            </div>
          </div>

        </div>
      </section>

      {/* ===================== PART 4: PRIVACY, COMFORT & ACCESSIBILITY WIDE BANNER ===================== */}
      <section className={`p-8 sm:p-12 rounded-4xl border shadow-card space-y-8 ${
        highContrast 
          ? 'bg-white dark:bg-black border-4 border-black dark:border-white text-black dark:text-white' 
          : 'bg-gradient-to-br from-emerald-50/90 via-teal-50/70 to-teal-100/60 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/40 border-teal-200/70 dark:border-slate-800'
      }`}>
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl font-extrabold font-serif text-slate-900 dark:text-white">
            {t.privacySection.bannerTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Engineered strictly under Digital Personal Data Protection (DPDP) Act 2023 principles for vulnerable elderly populations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          
          {/* Privacy First */}
          <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-emerald-200/80 dark:border-slate-700 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white font-serif">
              {t.privacySection.p1Title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {t.privacySection.p1Desc}
            </p>
          </div>

          {/* Regional Language Support */}
          <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-teal-200/80 dark:border-slate-700 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 flex items-center justify-center">
              <Globe2 className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white font-serif">
              {t.privacySection.p2Title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {t.privacySection.p2Desc}
            </p>
          </div>

          {/* Easy to Use */}
          <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-teal-200/80 dark:border-slate-700 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 flex items-center justify-center">
              <Accessibility className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white font-serif">
              {t.privacySection.p3Title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {t.privacySection.p3Desc}
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};
