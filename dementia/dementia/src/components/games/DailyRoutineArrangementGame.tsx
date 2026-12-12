import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowUp, 
  ArrowDown, 
  Volume2, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  RotateCcw, 
  Layers, 
  Move,
  Heart,
  ChevronRight,
  Info
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { GameSummaryModal } from './GameSummaryModal';
import { GameSummary } from '../../types/games';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface RoutineActivityCard {
  id: string;
  name: string;
  regionalName: string;
  tamilName: string;
  image: string;
  chronologicalOrder: number; // 1 to 6
  icon: string;
  description: string;
}

const ALL_ROUTINE_ACTIVITIES: RoutineActivityCard[] = [
  {
    id: 'act-wakeup',
    name: 'Wake up',
    regionalName: 'পুৱা সাৰ পোৱা (Wake up)',
    tamilName: 'காலையில் எழுந்திருத்தல் (Wake up)',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80',
    chronologicalOrder: 1,
    icon: '🌅',
    description: 'Waking up refreshed as the morning sun enters the bedroom.',
  },
  {
    id: 'act-brush',
    name: 'Brush teeth',
    regionalName: 'দাঁত মাজা (Brush teeth)',
    tamilName: 'பல் துலக்குதல் (Brush teeth)',
    image: 'https://images.unsplash.com/photo-1559591937-e1032b4b455c?auto=format&fit=crop&w=600&q=80',
    chronologicalOrder: 2,
    icon: '🪥',
    description: 'Brushing teeth with toothpaste and washing the face.',
  },
  {
    id: 'act-bath',
    name: 'Take a bath',
    regionalName: 'গা ধোৱা (Take a bath)',
    tamilName: 'குளித்தல் (Take a bath)',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    chronologicalOrder: 3,
    icon: '🚿',
    description: 'Taking a refreshing warm bath to feel clean and relaxed.',
  },
  {
    id: 'act-dress',
    name: 'Get dressed',
    regionalName: 'কাপোৰ পিন্ধা (Get dressed)',
    tamilName: 'ஆடை அணிதல் (Get dressed)',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
    chronologicalOrder: 4,
    icon: '👔',
    description: 'Putting on comfortable, clean everyday clothes.',
  },
  {
    id: 'act-breakfast',
    name: 'Have breakfast',
    regionalName: 'পুৱাৰ আহাৰ (Breakfast)',
    tamilName: 'காலை உணவு உண்ணுதல் (Breakfast)',
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80',
    chronologicalOrder: 5,
    icon: '🥣',
    description: 'Enjoying a warm breakfast, fruits, and hot tea.',
  },
  {
    id: 'act-walk',
    name: 'Take a walk',
    regionalName: 'ফুলনিত খোজ কঢ়া (Take a walk)',
    tamilName: 'நடைப்பயிற்சி செல்லுதல் (Take a walk)',
    image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=600&q=80',
    chronologicalOrder: 6,
    icon: '🚶',
    description: 'Taking a gentle walk in the garden or courtyard for fresh air.',
  },
];

interface DailyRoutineArrangementGameProps {
  patientUserId: string;
  onExit: () => void;
}

export const DailyRoutineArrangementGame: React.FC<DailyRoutineArrangementGameProps> = ({
  patientUserId,
  onExit,
}) => {
  const { speak, highContrast, language } = useAccessibility();

  // Difficulty Levels: 3 cards, 4 cards, or 5 cards
  const [cardCount, setCardCount] = useState<3 | 4 | 5>(3);
  const [currentCards, setCurrentCards] = useState<RoutineActivityCard[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Submission & Feedback State
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCorrectSequence, setIsCorrectSequence] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta'>('en');

  // Performance telemetry
  const [sessionSummary, setSessionSummary] = useState<GameSummary | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  // Function to initialize cards based on difficulty
  const initializeGame = (count: 3 | 4 | 5) => {
    let subset: RoutineActivityCard[] = [];
    if (count === 3) {
      // 3 cards: Wake up -> Have breakfast -> Take a walk
      subset = [
        ALL_ROUTINE_ACTIVITIES[0], // Wake up (1)
        ALL_ROUTINE_ACTIVITIES[4], // Have breakfast (5)
        ALL_ROUTINE_ACTIVITIES[5], // Take a walk (6)
      ];
    } else if (count === 4) {
      // 4 cards: Wake up -> Brush teeth -> Have breakfast -> Take a walk
      subset = [
        ALL_ROUTINE_ACTIVITIES[0], // Wake up (1)
        ALL_ROUTINE_ACTIVITIES[1], // Brush teeth (2)
        ALL_ROUTINE_ACTIVITIES[4], // Have breakfast (5)
        ALL_ROUTINE_ACTIVITIES[5], // Take a walk (6)
      ];
    } else {
      // 5 cards: Wake up -> Brush teeth -> Take a bath -> Have breakfast -> Take a walk
      subset = [
        ALL_ROUTINE_ACTIVITIES[0], // Wake up (1)
        ALL_ROUTINE_ACTIVITIES[1], // Brush teeth (2)
        ALL_ROUTINE_ACTIVITIES[2], // Take a bath (3)
        ALL_ROUTINE_ACTIVITIES[4], // Have breakfast (5)
        ALL_ROUTINE_ACTIVITIES[5], // Take a walk (6)
      ];
    }

    // Scramble the cards order (guarantee not already sorted)
    const shuffled = [...subset];
    do {
      shuffled.sort(() => Math.random() - 0.5);
    } while (isAlreadySorted(shuffled) && shuffled.length > 1);

    setCurrentCards(shuffled);
    setIsSubmitted(false);
    setIsCorrectSequence(false);
    setFeedbackMessage('');
    startTimeRef.current = Date.now();
  };

  const isAlreadySorted = (cards: RoutineActivityCard[]) => {
    for (let i = 0; i < cards.length - 1; i++) {
      if (cards[i].chronologicalOrder > cards[i + 1].chronologicalOrder) return false;
    }
    return true;
  };

  useEffect(() => {
    initializeGame(cardCount);
  }, [cardCount]);

  // Voice speech with language target
  const speakAudioPrompt = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.lang = voiceLang === 'ta' ? 'ta-IN' : 'en-US';
      window.speechSynthesis.speak(utterance);
    } catch {
      speak(text);
    }
  };

  // Initial prompt on game load
  useEffect(() => {
    const prompt = voiceLang === 'ta'
      ? 'காலை தினசரி செயல்பாடுகளை சரியான வரிசையில் அடுக்கவும். அட்டைகளை நகர்த்த அம்புக்குறிகளைப் பயன்படுத்தலாம்.'
      : 'Arrange your daily routine activities in the correct order. You can drag cards or use the up and down arrow buttons.';
    speakAudioPrompt(prompt);
  }, [cardCount, voiceLang]);

  // Move Card Up
  const handleMoveUp = (index: number) => {
    if (index === 0 || isSubmitted) return;
    soundEffects.playTap();
    const newCards = [...currentCards];
    const temp = newCards[index];
    newCards[index] = newCards[index - 1];
    newCards[index - 1] = temp;
    setCurrentCards(newCards);
  };

  // Move Card Down
  const handleMoveDown = (index: number) => {
    if (index === currentCards.length - 1 || isSubmitted) return;
    soundEffects.playTap();
    const newCards = [...currentCards];
    const temp = newCards[index];
    newCards[index] = newCards[index + 1];
    newCards[index + 1] = temp;
    setCurrentCards(newCards);
  };

  // Drag and Drop handlers
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex || isSubmitted) return;
    soundEffects.playTap();
    const newCards = [...currentCards];
    const draggedCard = newCards[draggedIndex];
    newCards.splice(draggedIndex, 1);
    newCards.splice(targetIndex, 0, draggedCard);
    setCurrentCards(newCards);
    setDraggedIndex(null);
  };

  // Check Sequence Submission
  const handleCheckSequence = async () => {
    let correct = true;
    for (let i = 0; i < currentCards.length - 1; i++) {
      if (currentCards[i].chronologicalOrder > currentCards[i + 1].chronologicalOrder) {
        correct = false;
        break;
      }
    }

    setIsSubmitted(true);
    setIsCorrectSequence(correct);

    if (correct) {
      soundEffects.playSuccess();
      const msg = voiceLang === 'ta'
        ? 'மிக அருமை! நீங்கள் தினசரி காலை வழக்கத்தை சரியான வரிசையில் அமைத்துவிட்டீர்கள்!'
        : 'Wonderful! You arranged your daily routine in the perfect chronological order.';
      setFeedbackMessage(msg);
      speakAudioPrompt(msg);
    } else {
      const msg = voiceLang === 'ta'
        ? 'நல்ல முயற்சி! வழக்கமான காலை வரிசை: முதலில் எழுந்திருப்பது, பல் துலக்குவது, காலை உணவு மற்றும் நடைப்பயிற்சி.'
        : 'Good effort! Notice the natural order of the day: First we wake up, then brush teeth, have breakfast, and take a gentle walk.';
      setFeedbackMessage(msg);
      speakAudioPrompt(msg);
    }

    // Save Game Performance in Database
    const durationSec = Math.max(10, Math.round((Date.now() - startTimeRef.current) / 1000));
    await repo.recordGameSession({
      patient_user_id: patientUserId,
      game_id: 'routine-arrangement',
      started_at: new Date(startTimeRef.current).toISOString(),
      ended_at: new Date().toISOString(),
      status: 'completed',
      difficulty_start: cardCount === 3 ? 1 : cardCount === 4 ? 2 : 3,
      difficulty_end: cardCount === 3 ? 1 : cardCount === 4 ? 2 : 3,
      questions_attempted: 1,
      correct_answers: correct ? 1 : 0,
      hints_used: 0,
      completion_rate: 100,
      average_response_time_ms: durationSec * 1000,
      sync_status: 'synced',
    });
  };

  // Automatically show the correct sorted sequence
  const handleShowCorrectSequence = () => {
    const sorted = [...currentCards].sort((a, b) => a.chronologicalOrder - b.chronologicalOrder);
    setCurrentCards(sorted);
    setIsCorrectSequence(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Header Card */}
      <div className={`p-6 sm:p-8 rounded-4xl border shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/30 text-teal-200 border border-teal-400/30">
              Cognitive Game · Executive Sequencing
            </span>
            <span className="text-xs text-teal-200 font-medium">
              Daily Living Routine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif">
            Daily Routine Arrangement
          </h1>
          <p className="text-xs sm:text-sm text-teal-100/90 font-light max-w-xl">
            Arrange daily morning activities in the order you do them. Drag cards or tap the Up/Down arrows.
          </p>
        </div>

        {/* Audio & Language Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-white/10 p-1 border border-white/20 text-xs font-bold">
            <button
              onClick={() => setVoiceLang('en')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                voiceLang === 'en' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-100 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setVoiceLang('ta')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                voiceLang === 'ta' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-100 hover:text-white'
              }`}
            >
              தமிழ் (Tamil)
            </button>
          </div>

          <button
            onClick={() => speakAudioPrompt(
              voiceLang === 'ta'
                ? 'காலை தினசரி செயல்பாடுகளை சரியான வரிசையில் அடுக்கவும்.'
                : 'Arrange your daily routine activities in the correct order. Tap up or down arrows to swap position.'
            )}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 shadow-sm transition-colors cursor-pointer"
            title="Read instructions aloud"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Difficulty Level Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Select Number of Activities:
          </span>
        </div>

        <div className="flex items-center gap-2">
          {[
            { count: 3 as const, label: '3 Activities (Beginner)' },
            { count: 4 as const, label: '4 Activities (Intermediate)' },
            { count: 5 as const, label: '5 Activities (Advanced)' },
          ].map(lvl => (
            <button
              key={lvl.count}
              onClick={() => setCardCount(lvl.count)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                cardCount === lvl.count
                  ? 'bg-teal-700 text-white shadow-soft dark:bg-teal-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Arrangement Container */}
      <div className="p-6 sm:p-8 rounded-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
        
        {/* Instruction Guidance */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Info className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              {voiceLang === 'ta'
                ? 'முதல் செயல்பாடு மேலே இருக்க வேண்டும். கடைசி செயல்பாடு கீழே இருக்க வேண்டும்.'
                : 'Top card should be the first morning activity. Bottom card should be the final activity.'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Move className="w-3.5 h-3.5" /> Drag or tap ▲ / ▼ arrows
          </div>
        </div>

        {/* Activity Cards List */}
        <div className="space-y-3.5">
          {currentCards.map((card, index) => {
            const isFirst = index === 0;
            const isLast = index === currentCards.length - 1;

            return (
              <div
                key={card.id}
                draggable={!isSubmitted}
                onDragStart={() => handleDragStart(index)}
                onDragOver={e => handleDragOver(e, index)}
                onDrop={() => handleDrop(index)}
                className={`p-4 sm:p-5 rounded-3xl border-2 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-800/90 shadow-sm ${
                  isSubmitted
                    ? isCorrectSequence
                      ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-300 dark:border-slate-700'
                    : 'border-slate-200 dark:border-slate-700 hover:border-teal-400'
                }`}
              >
                {/* Step Number + Photo + Label */}
                <div className="flex items-center gap-4 flex-1">
                  {/* Step Pill */}
                  <div className="w-10 h-10 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 flex items-center justify-center font-extrabold text-base shrink-0 border border-teal-200 dark:border-teal-800">
                    {index + 1}
                  </div>

                  {/* Photo Thumbnail */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700">
                    <img 
                      src={card.image} 
                      alt={card.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Name and description */}
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl select-none">{card.icon}</span>
                      <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                        {voiceLang === 'ta' ? card.tamilName : card.name}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {card.description}
                    </p>
                  </div>
                </div>

                {/* Arrow Controls (Elderly-Friendly Buttons) */}
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={isFirst || isSubmitted}
                    className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-700 hover:bg-teal-50 dark:hover:bg-teal-900/40 text-slate-700 dark:text-slate-200 hover:text-teal-700 border border-slate-200 dark:border-slate-600 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer flex items-center gap-1 font-bold text-xs"
                    title="Move this activity up"
                  >
                    <ArrowUp className="w-4 h-4 text-teal-600" />
                    <span>Up</span>
                  </button>

                  <button
                    onClick={() => handleMoveDown(index)}
                    disabled={isLast || isSubmitted}
                    className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-700 hover:bg-teal-50 dark:hover:bg-teal-900/40 text-slate-700 dark:text-slate-200 hover:text-teal-700 border border-slate-200 dark:border-slate-600 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer flex items-center gap-1 font-bold text-xs"
                    title="Move this activity down"
                  >
                    <ArrowDown className="w-4 h-4 text-teal-600" />
                    <span>Down</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feedback Display */}
        {isSubmitted && (
          <div className={`p-6 rounded-3xl border animate-in fade-in space-y-3 ${
            isCorrectSequence
              ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 text-emerald-950 dark:text-emerald-100'
              : 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 text-amber-950 dark:text-amber-100'
          }`}>
            <div className="flex items-center gap-2 font-bold text-base">
              {isCorrectSequence ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  <span>Perfect Routine Sequence!</span>
                </>
              ) : (
                <>
                  <Heart className="w-6 h-6 text-amber-600" />
                  <span>Gentle Observation:</span>
                </>
              )}
            </div>

            <p className="text-sm sm:text-base leading-relaxed font-medium">
              {feedbackMessage}
            </p>

            {!isCorrectSequence && (
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={handleShowCorrectSequence}
                  className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Show Natural Daily Sequence
                </button>
                <button
                  onClick={() => initializeGame(cardCount)}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <AccessibleButton
            variant="outline"
            size="md"
            onClick={onExit}
          >
            Exit Game
          </AccessibleButton>

          {!isSubmitted ? (
            <AccessibleButton
              variant="primary"
              size="lg"
              onClick={handleCheckSequence}
              icon={<CheckCircle2 className="w-5 h-5" />}
              className="bg-teal-700 hover:bg-teal-800 text-white"
            >
              Check My Routine Sequence
            </AccessibleButton>
          ) : (
            <AccessibleButton
              variant="primary"
              size="lg"
              onClick={() => {
                if (cardCount === 3) setCardCount(4);
                else if (cardCount === 4) setCardCount(5);
                else initializeGame(3);
              }}
              icon={<Sparkles className="w-5 h-5" />}
              className="bg-teal-700 hover:bg-teal-800 text-white"
            >
              {cardCount < 5 ? 'Play Next Difficulty Level' : 'Play Again'}
            </AccessibleButton>
          )}
        </div>

      </div>

    </div>
  );
};

