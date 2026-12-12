import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  CheckCircle2, 
  Volume2, 
  ArrowRight, 
  ArrowLeft, 
  RotateCcw, 
  Sparkles, 
  Play, 
  ShieldCheck, 
  Award, 
  HelpCircle,
  Clock,
  Layers,
  ChevronRight,
  TrendingUp,
  Heart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { 
  ASSESSMENT_QUESTIONS, 
  AssessmentEngine, 
  AssessmentQuestion 
} from '../lib/ai/assessmentEngine';
import { 
  AssessmentRecord, 
  AssessmentAnswerRecord, 
  StoredGameRecommendation 
} from '../types/database';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { soundEffects } from '../lib/audio/soundEffects';

export const AssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, registeredPatient, activePatientId, refreshPatientProfile } = useAuth();
  const { highContrast, speak } = useAccessibility();

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Result state
  const [savedRecord, setSavedRecord] = useState<AssessmentRecord | null>(null);
  const [recommendations, setRecommendations] = useState<StoredGameRecommendation[]>([]);

  const patientName = registeredPatient?.full_name || currentUser?.display_name || 'Elder Patient';
  const patientId = registeredPatient?.patient_id || activePatientId || 'PID-2026-001';

  const totalQuestions = ASSESSMENT_QUESTIONS.length;
  const currentQuestion: AssessmentQuestion = ASSESSMENT_QUESTIONS[currentIdx];
  const progressPercent = Math.round(((currentIdx + 1) / totalQuestions) * 100);

  // Read question prompt aloud when index changes
  useEffect(() => {
    setShowHint(false);
  }, [currentIdx]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    soundEffects.playTap();
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleNext = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      handleSubmitAssessment();
    }
  };

  const handlePrevious = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const handleSubmitAssessment = async () => {
    setIsSubmitting(true);
    soundEffects.playSuccess();

    try {
      const assessmentId = `asmt-${Date.now()}`;
      const { record, answers } = AssessmentEngine.calculateAssessment(
        patientId,
        assessmentId,
        selectedAnswers
      );

      // Save to database permanently via repository
      const saved = await repo.saveAssessment(record, answers);
      setSavedRecord(saved.record);
      setRecommendations(saved.recommendations);
      setIsCompleted(true);
      await refreshPatientProfile();

      speak(`Congratulations ${patientName}! Your initial cognitive assessment is complete. Your personalized cognitive games are ready.`);
    } catch (err) {
      console.error('Failed to submit assessment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLaunchGame = (gameId: string) => {
    navigate(`/play/${gameId}`);
  };

  const getScoreColor = (percent: number) => {
    if (percent >= 75) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (percent >= 50) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-teal-700 bg-teal-50 border-teal-200';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/patient" label="Back to Dashboard" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200">
          CogniCare Cognitive Evaluation
        </span>
      </div>

      {/* Top Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-800 to-teal-700 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm text-teal-100">
              Patient Assessment ID: {patientId}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif">
            {isCompleted ? 'Assessment Completed & Recommended Activities' : 'Initial Cognitive Assessment'}
          </h1>
          <p className="text-sm text-teal-100/90 font-light">
            Patient: <strong>{patientName}</strong> · Simple, non-punitive evaluation for activity tailoring.
          </p>
        </div>

        <button
          onClick={() => speak(isCompleted ? 'Here are your personalized cognitive game recommendations.' : currentQuestion.prompt)}
          className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer border border-white/20 shadow-soft"
          title="Read instructions aloud"
        >
          <Volume2 className="w-6 h-6" />
        </button>
      </div>

      {/* ===================== VIEW 1: ACTIVE QUESTIONS ===================== */}
      {!isCompleted ? (
        <div className={`p-6 sm:p-10 rounded-3xl border shadow-card space-y-8 ${
          highContrast 
            ? 'bg-white border-4 border-black text-black' 
            : 'bg-white dark:bg-slate-900 border-teal-100 dark:border-slate-800 text-slate-800 dark:text-slate-100'
        }`}>

          {/* Progress Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
                <Brain className="w-4 h-4" />
                Category: {currentQuestion.categoryLabel}
              </span>
              <span>Question {currentIdx + 1} of {totalQuestions}</span>
            </div>
            {/* Visual Progress Bar */}
            <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div 
                className="h-full bg-teal-600 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Question Prompt */}
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <span className="text-4xl p-3 bg-teal-50 dark:bg-slate-800 rounded-2xl border border-teal-200/80 dark:border-slate-700 shadow-inner">
                {currentQuestion.icon}
              </span>
              <div className="space-y-2 flex-1">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {currentQuestion.prompt}
                </h2>
                <button
                  type="button"
                  onClick={() => speak(currentQuestion.prompt)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-900 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Listen to Question
                </button>
              </div>
            </div>

            {/* Optional Hint */}
            {currentQuestion.elderlyHint && (
              <div className="pt-2">
                {!showHint ? (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 underline cursor-pointer flex items-center gap-1"
                  >
                    <HelpCircle className="w-4 h-4" /> Need a gentle hint?
                  </button>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 leading-relaxed animate-in fade-in">
                    <strong>Gentle Hint:</strong> {currentQuestion.elderlyHint}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Answer Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {currentQuestion.options.map(opt => {
              const isSelected = selectedAnswers[currentQuestion.id] === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                  className={`p-5 rounded-2xl border-2 text-left font-bold transition-all cursor-pointer flex items-center justify-between text-base sm:text-lg min-h-[72px] ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 shadow-md ring-2 ring-teal-400'
                      : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-xs'
                  }`}
                >
                  <span>{opt.text}</span>
                  {isSelected && <CheckCircle2 className="w-6 h-6 flex-shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-100">
            <AccessibleButton
              variant="outline"
              size="lg"
              onClick={handlePrevious}
              disabled={currentIdx === 0}
              icon={<ArrowLeft className="w-5 h-5" />}
            >
              Previous
            </AccessibleButton>

            <AccessibleButton
              variant="primary"
              size="lg"
              onClick={handleNext}
              disabled={!selectedAnswers[currentQuestion.id] || isSubmitting}
              icon={currentIdx === totalQuestions - 1 ? <CheckCircle2 className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            >
              {currentIdx === totalQuestions - 1 ? (isSubmitting ? 'Calculating...' : 'Submit Assessment') : 'Next Question'}
            </AccessibleButton>
          </div>

        </div>
      ) : (
        /* ===================== VIEW 2: POST-ASSESSMENT RESULTS & RECOMMENDATIONS ===================== */
        <div className="space-y-8 animate-in fade-in">
          
          {/* Score Summary Card */}
          <div className={`p-8 rounded-3xl border shadow-card space-y-6 ${
            highContrast ? 'bg-white border-4 border-black text-black' : 'bg-white border-teal-100'
          }`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800">
                  Initial Cognitive Assessment Summary
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 font-serif">
                  Well Done, {patientName}!
                </h2>
                <p className="text-sm text-slate-600">
                  Patient ID: <span className="font-mono font-bold text-teal-800">{savedRecord?.patient_id}</span> · Completed on {new Date(savedRecord?.assessment_date || '').toLocaleDateString()}
                </p>
              </div>

              {/* Total Score Badge */}
              <div className="text-center p-4 rounded-3xl bg-teal-50 border-2 border-teal-300 min-w-[140px]">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">Total Score</span>
                <div className="text-4xl font-extrabold text-teal-900 mt-1">
                  {savedRecord?.total_score} / {totalQuestions}
                </div>
                <span className="text-sm font-bold text-teal-700">({savedRecord?.percentage}%)</span>
              </div>
            </div>

            {/* Category Performance Breakdown */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-teal-600" />
                Category-Wise Cognitive Breakdown
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { name: 'Memory', score: savedRecord?.memory_score || 0, icon: '🧠' },
                  { name: 'Attention', score: savedRecord?.attention_score || 0, icon: '👁️' },
                  { name: 'Recognition', score: savedRecord?.recognition_score || 0, icon: '☕' },
                  { name: 'Problem-Solving', score: savedRecord?.problem_solving_score || 0, icon: '⏰' },
                  { name: 'Logical Thinking', score: savedRecord?.logical_thinking_score || 0, icon: '🔄' },
                ].map(cat => (
                  <div key={cat.name} className={`p-4 rounded-2xl border text-center space-y-1 ${getScoreColor(cat.score)}`}>
                    <span className="text-2xl">{cat.icon}</span>
                    <p className="text-xs font-bold uppercase tracking-wider">{cat.name}</p>
                    <p className="text-2xl font-extrabold">{cat.score}%</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Medical Disclaimer Alert */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
              <strong>Medical Disclaimer:</strong> These assessment scores are calculated solely for tailored cognitive game recommendations and personalized activity pace. They do not constitute a clinical dementia diagnosis or measure of disease severity.
            </div>
          </div>

          {/* ===================== PERSONALIZED GAME RECOMMENDATIONS ===================== */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 font-serif flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-amber-500" />
                  Your Score-Based Recommended Activities
                </h3>
                <p className="text-sm text-slate-600">
                  Games dynamically selected to support your specific cognitive strengths and areas of gentle stimulation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.map(rec => (
                <div 
                  key={rec.recommendation_id} 
                  className="p-6 rounded-3xl bg-white border-2 border-slate-200/90 shadow-soft hover:shadow-card hover:border-teal-400 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        {rec.category}
                      </span>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Level: {rec.difficulty_level}
                      </span>
                    </div>

                    <h4 className="text-xl font-extrabold text-slate-900">
                      {rec.game_name}
                    </h4>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {rec.recommendation_reason}
                    </p>
                  </div>

                  <AccessibleButton
                    variant="primary"
                    size="md"
                    onClick={() => handleLaunchGame(rec.game_id)}
                    icon={<Play className="w-4 h-4 fill-current" />}
                    className="w-full"
                  >
                    Start Game Now
                  </AccessibleButton>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Navigation: Proceed to Patient Dashboard */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <button
              onClick={() => {
                setSelectedAnswers({});
                setIsCompleted(false);
                setCurrentIdx(0);
              }}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" /> Retake Assessment
            </button>

            <AccessibleButton
              variant="accent"
              size="xl"
              onClick={() => navigate('/patient')}
              icon={<ChevronRight className="w-6 h-6" />}
              className="w-full sm:w-auto"
            >
              Go to My Home Dashboard
            </AccessibleButton>
          </div>

        </div>
      )}

    </div>
  );
};
