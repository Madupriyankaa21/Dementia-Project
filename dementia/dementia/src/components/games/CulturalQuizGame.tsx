import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Heart, 
  Lightbulb, 
  CheckCircle, 
  XCircle, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { GameSummaryModal } from './GameSummaryModal';
import { GameSummary, QuizQuestion } from '../../types/games';
import { GameSession } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';
import { AdaptationEngine } from '../../lib/ai/adaptationEngine';

const CULTURAL_QUESTIONS: QuizQuestion[] = [
  {
    id: 'quiz-1',
    title: 'Which great river flows like the lifeline through the heart of Assam?',
    regionalTitle: 'অসমৰ বুকুত জীৱনৰেখা হৈ বৈ থকা পৱিত্ৰ নদীখন কি?',
    culturalTopic: 'River Heritage',
    region: 'Assam',
    storyContext: 'Carrying memories of ferry boats to Majuli, silver sands in winter, and the mighty monsoon waters.',
    audioText: 'Which great river flows like the lifeline through the heart of Assam?',
    options: [
      { id: 'q1-a', text: 'Brahmaputra River', regionalText: 'ব্ৰহ্মপুত্ৰ নদ (Brahmaputra)', isCorrect: true },
      { id: 'q1-b', text: 'Ganges River', regionalText: 'গংগা (Ganges)', isCorrect: false },
      { id: 'q1-c', text: 'Yamuna River', regionalText: 'যমুনা (Yamuna)', isCorrect: false },
    ],
    upliftingNote: 'The sacred Brahmaputra has inspired centuries of Dr. Bhupen Hazarika beloved songs.',
    difficulty: 1,
  },
  {
    id: 'quiz-2',
    title: 'During Rongali Bihu, which crispy cylindrical pitha filled with black sesame and jaggery is baked?',
    regionalTitle: 'ৰঙালী বিহুত ক’লা তিল আৰু গুৰৰ পুৰ দি তৈয়াৰ কৰা সোৱাদ পিঠাটো কি?',
    culturalTopic: 'Traditional Cuisine',
    region: 'Assam',
    storyContext: 'Freshly roasted on a cast-iron pan (Tawa) with aromatic Bora rice flour.',
    audioText: 'Which crispy pitha filled with black sesame and jaggery is baked during Bihu?',
    options: [
      { id: 'q2-a', text: 'Til Pitha', regionalText: 'তিল পিঠা (Til Pitha)', isCorrect: true },
      { id: 'q2-b', text: 'Laddoo', regionalText: 'লাড়ু (Laddoo)', isCorrect: false },
      { id: 'q2-c', text: 'Barfi', regionalText: 'বৰফী (Barfi)', isCorrect: false },
    ],
    upliftingNote: 'Nothing warms the home like the fragrant aroma of freshly rolled hot Til Pitha and morning tea.',
    difficulty: 1,
  },
  {
    id: 'quiz-3',
    title: 'In which beautiful hill state is the famous Hornbill Festival celebrated every December?',
    regionalTitle: 'প্ৰতিবছৰে ডিচেম্বৰ মাহত বিখ্যাত হৰ্ণবিল মহোৎসৱ কোনখন পাহাৰীয়া ৰাজ্যত উদযাপিত হয়?',
    culturalTopic: 'Festivals of Northeast',
    region: 'Nagaland',
    storyContext: 'At Kisama heritage village, echoing with community singing and tribal log drums.',
    audioText: 'In which hill state is the famous Hornbill Festival celebrated?',
    options: [
      { id: 'q3-a', text: 'Nagaland', regionalText: 'নাগালেণ্ড (Nagaland)', isCorrect: true },
      { id: 'q3-b', text: 'Goa', regionalText: 'গোৱা (Goa)', isCorrect: false },
      { id: 'q3-c', text: 'Punjab', regionalText: 'পাঞ্জাৱ (Punjab)', isCorrect: false },
    ],
    upliftingNote: 'The festival of festivals brings together all 17 major tribes in colorful unity.',
    difficulty: 1,
  },
  {
    id: 'quiz-4',
    title: 'Which rhythmic folk dance of Mizoram involves dancing gracefully between clapping bamboo poles?',
    regionalTitle: 'মিজোৰামৰ বাঁহৰ তালত সুন্দৰকৈ নৃত্য কৰা পৰম্পৰাগত লোকনৃত্য কি?',
    culturalTopic: 'Folk Dance',
    region: 'Mizoram',
    storyContext: 'Performed with bells and colorful headgear during the joyful Chapchar Kut harvest.',
    audioText: 'Which rhythmic folk dance of Mizoram involves clapping bamboo poles?',
    options: [
      { id: 'q4-a', text: 'Cheraw Bamboo Dance', regionalText: 'চেৰাও নৃত্য (Cheraw)', isCorrect: true },
      { id: 'q4-b', text: 'Kathak', regionalText: 'কথক (Kathak)', isCorrect: false },
      { id: 'q4-c', text: 'Bhangra', regionalText: 'ভাংৰা (Bhangra)', isCorrect: false },
    ],
    upliftingNote: 'Cheraw dance is celebrated worldwide for its perfect coordination, music, and joyful rhythm.',
    difficulty: 2,
  },
];

interface CulturalQuizGameProps {
  patientUserId: string;
  initialDifficulty?: number;
  onExit: () => void;
}

export const CulturalQuizGame: React.FC<CulturalQuizGameProps> = ({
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
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [sessionSummary, setSessionSummary] = useState<GameSummary | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const currentQuestion = CULTURAL_QUESTIONS[currentQuestionIndex];

  useEffect(() => {
    const promptText = language === 'as' ? currentQuestion.regionalTitle : currentQuestion.title;
    speak(promptText);
    setSelectedOptionId(null);
    setIsAnswered(false);
  }, [currentQuestionIndex, language]);

  const handleSelectOption = (optionId: string, isCorrect: boolean) => {
    if (isAnswered) return;

    soundEffects.playTap();
    setSelectedOptionId(optionId);
    setIsAnswered(true);

    if (isCorrect) {
      soundEffects.playSuccess();
      setCorrectAnswersCount(prev => prev + 1);
      speak(`Wonderful! ${currentQuestion.upliftingNote}`);
    } else {
      speak(`A warm attempt! ${currentQuestion.upliftingNote}`);
    }
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex + 1 < CULTURAL_QUESTIONS.length) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      await handleGameCompletion();
    }
  };

  const handleGameCompletion = async () => {
    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const accuracy = Math.round((correctAnswersCount / CULTURAL_QUESTIONS.length) * 100);

    const history = await repo.getPatientSessions(patientUserId);
    const adaptation = AdaptationEngine.evaluateDifficulty('cultural-quiz', difficulty, history);

    const newSession: GameSession = {
      id: 'sess-' + Date.now(),
      patient_user_id: patientUserId,
      game_id: 'cultural-quiz',
      started_at: new Date(startTimeRef.current).toISOString(),
      ended_at: new Date().toISOString(),
      status: 'completed',
      difficulty_start: difficulty,
      difficulty_end: adaptation.recommendedLevel,
      questions_attempted: CULTURAL_QUESTIONS.length,
      correct_answers: correctAnswersCount,
      hints_used: hintsUsed,
      completion_rate: accuracy,
      average_response_time_ms: Math.round((duration * 1000) / CULTURAL_QUESTIONS.length),
      sync_status: 'synced',
    };

    await repo.recordSession(newSession);

    await repo.updatePersonalization(patientUserId, {
      last_adaptation_reason: adaptation.reason,
    });

    setSessionSummary({
      sessionId: newSession.id,
      gameId: 'cultural-quiz',
      gameName: 'Cultural Reminiscence Quiz',
      startedAt: newSession.started_at,
      endedAt: newSession.ended_at!,
      difficultyLevel: difficulty,
      totalQuestions: CULTURAL_QUESTIONS.length,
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
        highContrast ? 'bg-white border-2 border-black text-black' : 'bg-white/80 border-amber-100'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif">
              {t.games.culturalQuiz.title}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {currentQuestion.region} · {currentQuestion.culturalTopic}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Question {currentQuestionIndex + 1} of {CULTURAL_QUESTIONS.length}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => speak(language === 'as' ? currentQuestion.regionalTitle : currentQuestion.title)}
            title="Read question"
            className="p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition-colors cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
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
        highContrast ? 'bg-white border-4 border-black' : 'bg-gradient-to-b from-amber-50/30 to-white border-amber-100'
      }`}>
        
        {/* Storytelling Context */}
        <div className="flex items-start gap-4 mb-6 p-4 rounded-2xl bg-amber-50/60 border border-amber-200/60">
          <Heart className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base text-amber-900 leading-relaxed italic">
            "{currentQuestion.storyContext}"
          </p>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug mb-8">
          {language === 'as' ? currentQuestion.regionalTitle : currentQuestion.title}
        </h2>

        {/* Options */}
        <div className="grid gap-4">
          {currentQuestion.options.map(option => {
            const isSelected = selectedOptionId === option.id;

            let btnStyles = 'bg-white hover:bg-amber-50 border-slate-200 text-slate-800';
            if (isAnswered) {
              if (option.isCorrect) {
                btnStyles = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400';
              } else if (isSelected) {
                btnStyles = 'bg-amber-50 border-amber-400 text-amber-950';
              } else {
                btnStyles = 'opacity-40 bg-slate-50 border-slate-200 text-slate-400';
              }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option.id, option.isCorrect)}
                disabled={isAnswered}
                className={`touch-target-elderly w-full p-5 rounded-2xl border-2 text-left flex items-center justify-between transition-all cursor-pointer font-bold text-lg sm:text-xl shadow-soft ${btnStyles}`}
              >
                <span>{language === 'en' ? option.text : (option.regionalText || option.text)}</span>
                {isAnswered && option.isCorrect && (
                  <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Uplifting Story Card after selection */}
        {isAnswered && (
          <div className="mt-8 p-5 rounded-2xl bg-teal-50 border border-teal-200 animate-in fade-in">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-800 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-teal-600" />
              Cherished Northeast Memory
            </div>
            <p className="text-slate-800 text-base leading-relaxed">
              {currentQuestion.upliftingNote}
            </p>

            <div className="mt-4 flex justify-end">
              <AccessibleButton
                variant="primary"
                size="lg"
                onClick={handleNextQuestion}
                icon={<ArrowRight className="w-5 h-5" />}
              >
                {currentQuestionIndex + 1 < CULTURAL_QUESTIONS.length ? 'Next Memory' : 'View Summary'}
              </AccessibleButton>
            </div>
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
            setDifficulty(sessionSummary.newDifficultyLevel);
          }}
          onReturnHome={onExit}
        />
      )}

    </div>
  );
};
