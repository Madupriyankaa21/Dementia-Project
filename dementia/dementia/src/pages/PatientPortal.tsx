import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  Heart, 
  Bell, 
  Sparkles, 
  Volume2, 
  Smile, 
  Play, 
  Calendar, 
  Clock, 
  HelpCircle,
  Sun,
  Moon,
  ChevronRight,
  BookOpen,
  TrendingUp,
  Award,
  Layers,
  Phone,
  ShieldCheck,
  UserCheck,
  Compass,
  ArrowRight,
  Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { RecommendationEngine } from '../lib/ai/recommendation';
import { ActivityRecommendation } from '../types/analytics';
import { MemoryItem, Reminder, GameSession, AssessmentRecord, StoredGameRecommendation } from '../types/database';
import { formatTextForLanguage } from '../lib/i18n/formatters';
import { NORTHEAST_STATES_LIST, StateHeritageInfo } from '../lib/heritage/northeastHeritageData';

import { MemoryCompanionModal } from '../components/patient/MemoryCompanionModal';
import { RemindersList } from '../components/patient/RemindersList';
import { PatientDailyRoutine } from '../components/patient/PatientDailyRoutine';
import { GentleCompanionMode } from '../components/patient/GentleCompanionMode';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { MedicalDisclaimer } from '../components/common/MedicalDisclaimer';

export const PatientPortal: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, patientProfile, registeredPatient, activePatientId } = useAuth();
  const { t, speak, language, highContrast } = useAccessibility();

  const [recommendations, setRecommendations] = useState<ActivityRecommendation[]>([]);
  const [storedRecs, setStoredRecs] = useState<StoredGameRecommendation[]>([]);
  const [latestAssessment, setLatestAssessment] = useState<AssessmentRecord | null>(null);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [recentSessions, setRecentSessions] = useState<GameSession[]>([]);

  // Modals
  const [showMemoriesModal, setShowMemoriesModal] = useState<boolean>(false);
  const [showRemindersModal, setShowRemindersModal] = useState<boolean>(false);
  const [showGentleMode, setShowGentleMode] = useState<boolean>(false);

  const patientId = registeredPatient?.patient_id || activePatientId || 'PID-2026-001';
  const user_id = currentUser?.id || 'user-patient-01';
  const rawPreferredName = registeredPatient?.full_name || patientProfile?.preferred_name || currentUser?.display_name || 'Friend';
  const preferredName = formatTextForLanguage(rawPreferredName, language);
  const culturalState = patientProfile?.cultural_preferences.state || 'Assam';

  const loadPatientData = async () => {
    const mems = await repo.getPatientMemories(user_id);
    setMemories(mems);

    const rems = await repo.getPatientReminders(user_id);
    setReminders(rems);

    const sess = await repo.getPatientSessions(user_id);
    setRecentSessions(sess);

    // Load latest assessment and score-based recommendations
    const asmt = await repo.getLatestAssessment(patientId);
    setLatestAssessment(asmt);

    const recs = await repo.getPatientRecommendations(patientId);
    setStoredRecs(recs);

    const engineRecs = RecommendationEngine.getRecommendations(patientProfile, sess.map(s => s.game_id));
    setRecommendations(engineRecs);
  };

  useEffect(() => {
    loadPatientData();
  }, [patientId, user_id, patientProfile]);

  // Greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.patient.greetingMorning;
    if (hour < 17) return t.patient.greetingAfternoon;
    return t.patient.greetingEvening;
  };

  const handleLaunchGame = (gameId: string) => {
    navigate(`/play/${gameId}`);
  };

  const activeRemindersCount = reminders.filter(r => r.status === 'active').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
      
      {/* Top back button */}
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/" label="Back to Home" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
          CogniCare Patient Companion Portal
        </span>
      </div>

      {/* Warm Personalized Header Banner */}
      <section className={`p-8 sm:p-10 rounded-4xl border shadow-card transition-all ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-700 via-teal-600 to-teal-800 text-white shadow-elderly dark:border-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm text-teal-100 border border-white/20">
                Patient ID: {patientId}
              </span>
              {registeredPatient?.age && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-teal-100">
                  Age: {registeredPatient.age} ({registeredPatient.gender})
                </span>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-teal-100">
                {culturalState}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight leading-tight">
              {getGreeting()}, {preferredName}
            </h1>

            <p className="text-base sm:text-lg text-teal-100 max-w-2xl font-light leading-relaxed">
              {t.patient.welcomeSubtext}
            </p>

            {registeredPatient?.emergency_contact && (
              <div className="flex items-center gap-2 text-xs text-teal-200/90 pt-1">
                <Phone className="w-3.5 h-3.5 text-teal-300" />
                <span>Emergency Contact: {registeredPatient.emergency_contact}</span>
              </div>
            )}
          </div>

          {/* Quick Voice Reader & Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => speak(`${getGreeting()}, ${preferredName}. Welcome to your CogniCare companion space.`)}
              className="p-4 rounded-3xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer border border-white/20 shadow-soft"
              title="Read greeting aloud"
            >
              <Volume2 className="w-8 h-8" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================== LATEST COGNITIVE ASSESSMENT & SCORES ===================== */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border-2 border-teal-200 dark:border-teal-800 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                Initial Cognitive Assessment Record
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
              Latest Evaluation: {latestAssessment ? `${latestAssessment.percentage}% Score (${latestAssessment.total_score}/10)` : 'Not Completed Yet'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {latestAssessment 
                ? `Last evaluated on ${new Date(latestAssessment.assessment_date).toLocaleDateString()} · Associated with Patient ID ${patientId}`
                : 'Take your initial 5-category evaluation to unlock tailored game recommendations.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <AccessibleButton
              variant="outline"
              size="md"
              onClick={() => navigate('/reports')}
              icon={<TrendingUp className="w-4 h-4" />}
            >
              View Progress Trends
            </AccessibleButton>

            <AccessibleButton
              variant="primary"
              size="md"
              onClick={() => navigate('/assessment')}
              icon={<Award className="w-4 h-4" />}
            >
              {latestAssessment ? 'Retake Assessment' : 'Start Initial Assessment'}
            </AccessibleButton>
          </div>
        </div>

        {/* 5-Category Scores Bar */}
        {latestAssessment && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
            {[
              { label: 'Memory', score: latestAssessment.memory_score, icon: '🧠' },
              { label: 'Attention', score: latestAssessment.attention_score, icon: '👁️' },
              { label: 'Recognition', score: latestAssessment.recognition_score, icon: '☕' },
              { label: 'Problem-Solving', score: latestAssessment.problem_solving_score, icon: '⏰' },
              { label: 'Logic', score: latestAssessment.logical_thinking_score, icon: '🔄' },
            ].map(item => (
              <div key={item.label} className="p-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800 text-center">
                <span className="text-lg">{item.icon}</span>
                <p className="text-xs font-bold text-teal-900 dark:text-teal-300 uppercase tracking-wider">{item.label}</p>
                <p className="text-xl font-extrabold text-teal-950 dark:text-teal-100">{item.score}%</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===================== TODAY'S ROUTINE & REMINDERS ===================== */}
      <section id="daily-routine" className="space-y-4">
        <PatientDailyRoutine 
          patientId={patientId} 
          patientName={preferredName} 
        />
      </section>

      {/* ===================== AVATAR-BASED PHYSICAL EXERCISE THERAPY ===================== */}
      <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-800 to-slate-900 text-white shadow-card border-2 border-emerald-500/40 space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/30 text-emerald-200 border border-emerald-400/40">
                Avatar-Guided Physical Exercise Therapy
              </span>
              <span className="text-xs text-emerald-200/90 font-medium">
                Real-Time Animated Avatars · Deta Ramesh & Aita Kamala
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
              Gentle Physical Exercise & Movement Therapy
            </h2>
            <p className="text-sm sm:text-base text-emerald-100 leading-relaxed font-light">
              Demonstrated live by our friendly animated avatars with slow, elderly-safe movements. Supports seated armchair exercises, shoulder/wrist stretches, gentle supported marching, and movement sequences with bilingual Tamil and English voice prompts.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-emerald-100 border border-white/10">🪑 Seated Arm & Leg Raises</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-emerald-100 border border-white/10">🧘 Gentle Stretching</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-emerald-100 border border-white/10">🚶 Supported March & Balance</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-emerald-100 border border-white/10">👏 Movement Sequences</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <AccessibleButton
              variant="primary"
              size="xl"
              onClick={() => navigate('/exercise')}
              icon={<Activity className="w-6 h-6 text-white" />}
              className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-md cursor-pointer justify-center"
            >
              Start Exercise Session
            </AccessibleButton>
          </div>
        </div>
      </section>

      {/* Primary Actions: Play Next Game & Gentle Companion Mode */}
      <section id="play" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Brain className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
              {t.patient.playGame}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">
            Adaptive cognitive engagement activities
          </span>
        </div>

        {/* Top Recommended Game Card */}
        {recommendations.length > 0 && (
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-50 via-white to-teal-50/50 dark:from-slate-800 dark:via-slate-800 dark:to-teal-950/30 border-2 border-amber-300 dark:border-amber-700 shadow-soft hover:shadow-card transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
                  Recommended for You
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {recommendations[0].estimatedDurationMinutes} mins · Gentle Pace
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
                {language === 'en' ? recommendations[0].title : recommendations[0].regionalTitle}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {recommendations[0].reason}
              </p>
            </div>

            <AccessibleButton
              variant="accent"
              size="xl"
              onClick={() => handleLaunchGame(recommendations[0].gameId)}
              icon={<Play className="w-6 h-6 fill-current" />}
              className="w-full md:w-auto"
            >
              Start Activity Now
            </AccessibleButton>
          </div>
        )}

        {/* 5 Cognitive Games Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 pt-4">
          {[
            {
              id: 'object-identification',
              title: 'Everyday Objects',
              regionalTitle: 'দৈনন্দিন বস্তু চিনাক্তকৰণ',
              icon: '🕰️',
              desc: 'Identify familiar items like Clock, Spoon, Cup, Shoes, and Comb with positive feedback.',
              bgColor: 'hover:border-emerald-500',
            },
            {
              id: 'routine-arrangement',
              title: 'Daily Routine',
              regionalTitle: 'দৈনন্দিন ৰুটিন শৃংখলা',
              icon: '🗓️',
              desc: 'Arrange morning activities in sequence with accessible buttons or touch.',
              bgColor: 'hover:border-indigo-500',
            },
            {
              id: 'picture-matching',
              title: 'Picture Matching',
              regionalTitle: 'ম্যাচিং ছবি (Picture Matching)',
              icon: '🎴',
              desc: 'Match pairs of traditional hats, rhinos, and tea leaves.',
              bgColor: 'hover:border-teal-500',
            },
            {
              id: 'sequence-recall',
              title: 'Sequence Recall',
              regionalTitle: 'ক্ৰম মনত পেলোৱা (Sequence)',
              icon: '✨',
              desc: 'Remember the sequence of symbols and tap in order.',
              bgColor: 'hover:border-amber-500',
            },
            {
              id: 'cultural-quiz',
              title: 'Cultural Reminiscence',
              regionalTitle: 'সাংস্কৃতিক স্মৃতি কুইজ',
              icon: '🎺',
              desc: 'Cherished memories of Bihu, hornbill, and traditional food.',
              bgColor: 'hover:border-rose-500',
            },
          ].map(game => (
            <div
              key={game.id}
              onClick={() => handleLaunchGame(game.id)}
              className={`p-6 rounded-3xl bg-white dark:bg-slate-800 border-2 border-slate-200/80 dark:border-slate-700 shadow-soft hover:shadow-card transition-all cursor-pointer flex flex-col justify-between group ${game.bgColor}`}
            >
              <div className="space-y-3">
                <span className="text-5xl select-none group-hover:scale-110 transition-transform inline-block">
                  {game.icon}
                </span>
                <h4 className="font-extrabold text-xl text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  {language === 'en' ? game.title : game.regionalTitle}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {game.desc}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs font-bold text-teal-700 dark:text-teal-400">
                <span>Play Now</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Middle Grid: Memories, Reminders & Gentle Companion */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: My Memories */}
        <div
          onClick={() => navigate('/memories')}
          className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft hover:shadow-card hover:border-rose-400 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div className="space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Heart className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
              {t.patient.myMemories}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Family photographs with 3-stage gentle hints and warm audio stories.
            </p>
            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300">
              Interactive Reminiscence Mode
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-sm font-bold text-rose-700 dark:text-rose-400">
            <span>Open My Memories Journey</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 2: Today's Routine & Reminders */}
        <div
          onClick={() => setShowRemindersModal(true)}
          className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft hover:shadow-card hover:border-amber-400 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div className="space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Bell className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
              {t.patient.dailyReminders}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.patient.dailyRemindersDesc}
            </p>
            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
              {activeRemindersCount} Scheduled Today
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-sm font-bold text-amber-700 dark:text-amber-400">
            <span>View Routines</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 3: Gentle Companion Mode */}
        <div
          onClick={() => setShowGentleMode(true)}
          className="p-8 rounded-3xl bg-gradient-to-br from-teal-900 to-slate-900 text-white shadow-soft hover:shadow-card transition-all cursor-pointer flex flex-col justify-between group dark:border dark:border-slate-700"
        >
          <div className="space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-white/10 text-teal-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-extrabold font-serif text-white">
              {t.patient.gentleCompanion}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t.patient.gentleCompanionDesc}
            </p>
            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-teal-800 text-teal-200">
              Screen-Light Relaxing Display
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-white/10 flex items-center justify-between text-sm font-bold text-teal-300">
            <span>Begin Calm Mode</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </section>

      {/* ===================== PART 9: EXPLORE NORTHEAST HERITAGE & FOLKLORE (8 STATES) ===================== */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Compass className="w-6 h-6 text-teal-700 dark:text-teal-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                Cultural Reminiscence & Regional Heritage
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
              Explore Northeast Heritage & Folklore
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
              “Connecting elderly individuals with familiar languages, cultural experiences, and meaningful memories.”
            </p>
          </div>

          <AccessibleButton
            variant="outline"
            size="md"
            onClick={() => navigate('/cultural-library')}
            icon={<BookOpen className="w-4 h-4" />}
          >
            Cultural Library
          </AccessibleButton>
        </div>

        {/* 8 Regional Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {NORTHEAST_STATES_LIST.map((state: StateHeritageInfo) => (
            <div
              key={state.id}
              onClick={() => navigate(`/heritage/${state.id}`)}
              className="rounded-3xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between group"
            >
              {/* Image & Badges */}
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-700">
                <img
                  src={state.cardImage || state.bannerImage}
                  alt={state.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white shadow-xs backdrop-blur-sm">
                  {state.language}
                </span>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-xl font-bold font-serif leading-snug drop-shadow-sm">
                    {state.name}
                  </h3>
                </div>
              </div>

              {/* Tagline & Button */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed italic">
                  "{state.shortDescription}"
                </p>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs font-bold text-teal-700 dark:text-teal-400 group-hover:text-teal-800">
                  <span>Explore State Heritage</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modals */}
      {showMemoriesModal && (
        <MemoryCompanionModal
          memories={memories}
          patientName={preferredName}
          onClose={() => setShowMemoriesModal(false)}
        />
      )}

      {showRemindersModal && (
        <RemindersList
          reminders={reminders}
          patientId={patientId}
          patientName={preferredName}
          onClose={() => setShowRemindersModal(false)}
          onRefresh={loadPatientData}
        />
      )}

      {showGentleMode && (
        <GentleCompanionMode
          patientName={preferredName}
          onClose={() => setShowGentleMode(false)}
        />
      )}

      <MedicalDisclaimer />

    </div>
  );
};
