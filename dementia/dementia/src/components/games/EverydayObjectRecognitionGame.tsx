import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Lightbulb, 
  CheckCircle, 
  HelpCircle, 
  XCircle, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { GameSummaryModal } from './GameSummaryModal';
import { GameSummary, RecognitionQuestion } from '../../types/games';
import { GameSession } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';
import { AdaptationEngine } from '../../lib/ai/adaptationEngine';

const OBJECT_QUESTIONS: RecognitionQuestion[] = [
  {
    id: 'obj-1',
    prompt: 'Which bamboo object is worn to shield from sun and rain in the paddy fields?',
    regionalPrompt: 'পথাৰত ৰ’দ আৰু বৰষুণৰ পৰা বাচিবলৈ মূৰত কি পিন্ধা হয়?',
    hint: 'It is a conical bamboo hat decorated with red cloth.',
    regionalHint: 'এইটো বাঁহেৰে তৈয়াৰী ৰঙা কাপোৰেৰে সজোৱা টুপি।',
    iconName: '👒',
    difficulty: 1,
    options: [
      { id: 'opt-1a', text: 'Jaapi (Bamboo Sun Hat)', regionalText: 'জাপি (Jaapi)', isCorrect: true, explanation: 'The traditional woven bamboo sun hat.' },
      { id: 'opt-1b', text: 'Umbrella', regionalText: 'ছাতী (Umbrella)', isCorrect: false, explanation: 'Modern rain protection.' },
      { id: 'opt-1c', text: 'Pepa Horn', regionalText: 'পেঁপা (Pepa)', isCorrect: false, explanation: 'A musical wind instrument.' },
    ],
  },
  {
    id: 'obj-2',
    prompt: 'What basket do tea pluckers wear on their back to gather fresh green leaves?',
    regionalPrompt: 'চাহ বাগিচাত চাহপাত তুলিবলৈ পিঠিত কি পাচি ওলমাই লোৱা হয়?',
    hint: 'It is a lightweight woven bamboo basket strapped to the forehead.',
    regionalHint: 'বাঁহেৰে গুঠি তৈয়াৰ কৰা পাচি।',
    iconName: '🧺',
    difficulty: 1,
    options: [
      { id: 'opt-2a', text: 'Bamboo Tea Basket', regionalText: 'বাঁহৰ খৰাহী (Tea Basket)', isCorrect: true, explanation: 'Traditional bamboo plucking basket.' },
      { id: 'opt-2b', text: 'Steel Bucket', regionalText: 'বাল্টি (Bucket)', isCorrect: false, explanation: 'Metal household pail.' },
      { id: 'opt-2c', text: 'Clay Pitcher', regionalText: 'মাটিৰ কলহ (Clay Pitcher)', isCorrect: false, explanation: 'Water storage pot.' },
    ],
  },
  {
    id: 'obj-3',
    prompt: 'Which sacred woven cloth is presented to honor respected elders during Bihu?',
    regionalPrompt: 'বিহুত জ্যেষ্ঠজনক শ্ৰদ্ধা জনাবলৈ ডিঙিত কি দিয়া হয়?',
    hint: 'White cotton or silk with intricate red woven motifs.',
    regionalHint: 'ৰঙা ফুল তোলা অসমৰ গৌৰৱৰ বস্ত্ৰ।',
    iconName: '🧣',
    difficulty: 1,
    options: [
      { id: 'opt-3a', text: 'Phulam Gamosa (Woven Scarf)', regionalText: 'ফুলাম গামোচা (Gamosa)', isCorrect: true, explanation: 'The symbol of Assamese respect and love.' },
      { id: 'opt-3b', text: 'Woolen Blanket', regionalText: 'কম্বল (Blanket)', isCorrect: false, explanation: 'Bedding cloth.' },
      { id: 'opt-3c', text: 'Cotton Towel', regionalText: 'সাধাৰণ টাৱেল (Towel)', isCorrect: false, explanation: 'Everyday wipe cloth.' },
    ],
  },
  {
    id: 'obj-4',
    prompt: 'Which traditional wooden appliance is used in the kitchen to pound rice for pithas?',
    regionalPrompt: 'পিঠা বনাবলৈ চাউল গুড়ি কৰিবলৈ গাঁৱৰ চোতালত কি ব্যৱহাৰ কৰা হয়?',
    hint: 'A heavy wooden mortar and pestle operated by hand or foot.',
    regionalHint: 'কাঠেৰে সজা উৰাল বা ঢেকী।',
    iconName: '🪵',
    difficulty: 2,
    options: [
      { id: 'opt-4a', text: 'Dheki (Wooden Rice Pounder)', regionalText: 'ঢেকী বা উৰাল (Dheki)', isCorrect: true, explanation: 'Traditional wooden rice pounder.' },
      { id: 'opt-4b', text: 'Electric Blender', regionalText: 'মিক্সি (Blender)', isCorrect: false, explanation: 'Modern electrical appliance.' },
      { id: 'opt-4c', text: 'Rolling Pin', regionalText: 'বেলনা (Rolling Pin)', isCorrect: false, explanation: 'For rolling rotis.' },
    ],
  },
];

interface EverydayObjectRecognitionGameProps {
  patientUserId: string;
  initialDifficulty?: number;
  onExit: () => void;
}

export const EverydayObjectRecognitionGame: React.FC<EverydayObjectRecognitionGameProps> = ({
  patientUserId,
  initialDifficulty = 1,
  onExit,
}) => {
  const { t, speak, language, highContrast } = useAccessibility();

  const [difficulty, setDifficulty] = useState<number>(initialDifficulty);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [eliminatedOptionIds, setEliminatedOptionIds] = useState<string[]>([]);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [sessionSummary, setSessionSummary] = useState<GameSummary | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const currentQuestion = OBJECT_QUESTIONS[currentQuestionIndex];

  useEffect(() => {
    // Read question prompt aloud on load
    const promptText = language === 'as' ? currentQuestion.regionalPrompt : currentQuestion.prompt;
    speak(promptText);
    setSelectedOptionId(null);
    setIsAnswered(false);
    setEliminatedOptionIds([]);
  }, [currentQuestionIndex, language]);

  const handleSelectOption = (optionId: string, isCorrect: boolean) => {
    if (isAnswered) return;

    soundEffects.playTap();
    setSelectedOptionId(optionId);
    setIsAnswered(true);

    if (isCorrect) {
      soundEffects.playSuccess();
      setCorrectAnswersCount(prev => prev + 1);
      speak('Wonderful! That is correct.');
    } else {
      speak('Good try! Let us see the right answer.');
    }
  };

  const handleUseHint = () => {
    if (isAnswered) return;
    setHintsUsed(prev => prev + 1);
    soundEffects.playTap();

    // Eliminate 1 incorrect option
    const incorrect = currentQuestion.options.filter(o => !o.isCorrect && !eliminatedOptionIds.includes(o.id));
    if (incorrect.length > 0) {
      setEliminatedOptionIds(prev => [...prev, incorrect[0].id]);
      const hintMsg = language === 'as' ? currentQuestion.regionalHint : currentQuestion.hint;
      speak(`Hint: ${hintMsg}`);
    }
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex + 1 < OBJECT_QUESTIONS.length) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      await handleGameCompletion();
    }
  };

  const handleGameCompletion = async () => {
    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const accuracy = Math.round((correctAnswersCount / OBJECT_QUESTIONS.length) * 100);

    const history = await repo.getPatientSessions(patientUserId);
    const adaptation = AdaptationEngine.evaluateDifficulty('object-recognition', difficulty, history);

    const newSession: GameSession = {
      id: 'sess-' + Date.now(),
      patient_user_id: patientUserId,
      game_id: 'object-recognition',
      started_at: new Date(startTimeRef.current).toISOString(),
      ended_at: new Date().toISOString(),
      status: 'completed',
      difficulty_start: difficulty,
      difficulty_end: adaptation.recommendedLevel,
      questions_attempted: OBJECT_QUESTIONS.length,
      correct_answers: correctAnswersCount,
      hints_used: hintsUsed,
      completion_rate: accuracy,
      average_response_time_ms: Math.round((duration * 1000) / OBJECT_QUESTIONS.length),
      sync_status: 'synced',
    };

    await repo.recordSession(newSession);

    await repo.updatePersonalization(patientUserId, {
      last_adaptation_reason: adaptation.reason,
    });

    setSessionSummary({
      sessionId: newSession.id,
      gameId: 'object-recognition',
      gameName: 'Everyday Object Recognition',
      startedAt: newSession.started_at,
      endedAt: newSession.ended_at!,
      difficultyLevel: difficulty,
      totalQuestions: OBJECT_QUESTIONS.length,
      correctAnswers: correctAnswersCount,
      accuracy,
      hintsUsed,
      durationSeconds: duration,
      adaptationReason: adaptation.reason,
      newDifficultyLevel: adaptation.recommendedLevel,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Header */}
      <div className={`p-4 sm:p-6 rounded-3xl flex flex-wrap items-center justify-between gap-4 border shadow-soft ${
        highContrast ? 'bg-white border-2 border-black text-black' : 'bg-white/80 border-teal-100'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-teal-950 font-serif">
              {t.games.objectRecognition.title}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              Question {currentQuestionIndex + 1} of {OBJECT_QUESTIONS.length}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            {t.games.objectRecognition.instruction}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => speak(language === 'as' ? currentQuestion.regionalPrompt : currentQuestion.prompt)}
            title="Read question"
            className="p-3 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 transition-colors cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>

          <button
            onClick={handleUseHint}
            disabled={isAnswered}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Hint</span>
          </button>

          <button
            onClick={onExit}
            className="p-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
            title="Exit game"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      <div className={`p-6 sm:p-10 rounded-3xl border shadow-card ${
        highContrast ? 'bg-white border-4 border-black' : 'bg-white border-teal-100'
      }`}>
        
        {/* Visual Prompt */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 text-center sm:text-left">
          <div className="w-28 h-28 rounded-3xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center text-6xl shadow-inner flex-shrink-0">
            {currentQuestion.iconName}
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {language === 'as' ? currentQuestion.regionalPrompt : currentQuestion.prompt}
            </h2>
            {language !== 'en' && (
              <p className="text-base text-slate-600 mt-2 font-medium">
                {language === 'as' ? currentQuestion.prompt : currentQuestion.regionalPrompt}
              </p>
            )}
          </div>
        </div>

        {/* Options List */}
        <div className="grid gap-4">
          {currentQuestion.options.map(option => {
            const isEliminated = eliminatedOptionIds.includes(option.id);
            const isSelected = selectedOptionId === option.id;

            let btnStyles = 'bg-slate-50 hover:bg-teal-50/70 border-slate-200 text-slate-800';
            if (isAnswered) {
              if (option.isCorrect) {
                btnStyles = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400';
              } else if (isSelected) {
                btnStyles = 'bg-rose-50 border-rose-400 text-rose-950';
              } else {
                btnStyles = 'opacity-40 bg-slate-50 border-slate-200 text-slate-400';
              }
            } else if (isEliminated) {
              btnStyles = 'opacity-30 line-through bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed';
            }

            return (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option.id, option.isCorrect)}
                disabled={isAnswered || isEliminated}
                className={`touch-target-elderly w-full p-5 rounded-2xl border-2 text-left flex items-center justify-between transition-all cursor-pointer font-bold text-lg sm:text-xl ${btnStyles}`}
              >
                <span>{language === 'en' ? option.text : (option.regionalText || option.text)}</span>
                {isAnswered && option.isCorrect && (
                  <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Next Question Bar */}
        {isAnswered && (
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end">
            <AccessibleButton
              variant="primary"
              size="lg"
              onClick={handleNextQuestion}
              icon={<ArrowRight className="w-5 h-5" />}
            >
              {currentQuestionIndex + 1 < OBJECT_QUESTIONS.length ? 'Next Question' : 'View Summary'}
            </AccessibleButton>
          </div>
        )}

      </div>

      {/* Summary Modal */}
      {sessionSummary && (
        <GameSummaryModal
          summary={sessionSummary}
          onPlayAgain={() => {
            setSessionSummary(null);
            setCurrentQuestionIndex(0);
            setCorrectAnswersCount(0);
            setHintsUsed(0);
            setDifficulty(sessionSummary.newDifficultyLevel);
          }}
          onReturnHome={onExit}
        />
      )}

    </div>
  );
};
