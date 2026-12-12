import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Lightbulb, 
  Play, 
  Pause, 
  XCircle, 
  Sparkles, 
  RotateCcw,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { GameSummaryModal } from './GameSummaryModal';
import { GameSummary } from '../../types/games';
import { GameSession } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';
import { AdaptationEngine } from '../../lib/ai/adaptationEngine';

interface SymbolItem {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const SYMBOLS_POOL: SymbolItem[] = [
  { id: 's1', name: 'Pepa Horn', icon: '🎺', color: 'bg-amber-100 border-amber-300 text-amber-900' },
  { id: 's2', name: 'Assam Tea', icon: '🍵', color: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
  { id: 's3', name: 'Rhino', icon: '🦏', color: 'bg-slate-100 border-slate-300 text-slate-900' },
  { id: 's4', name: 'Loktak Lotus', icon: '🪷', color: 'bg-rose-100 border-rose-300 text-rose-900' },
  { id: 's5', name: 'Jaapi Hat', icon: '👒', color: 'bg-teal-100 border-teal-300 text-teal-900' },
];

interface SequenceRecallGameProps {
  patientUserId: string;
  initialDifficulty?: number;
  onExit: () => void;
}

export const SequenceRecallGame: React.FC<SequenceRecallGameProps> = ({
  patientUserId,
  initialDifficulty = 1,
  onExit,
}) => {
  const { t, speak, highContrast } = useAccessibility();

  const [difficulty, setDifficulty] = useState<number>(initialDifficulty);
  const [phase, setPhase] = useState<'watching' | 'player_turn' | 'feedback'>('watching');
  const [sequence, setSequence] = useState<SymbolItem[]>([]);
  const [activeHighlightIndex, setActiveHighlightIndex] = useState<number | null>(null);
  const [playerInput, setPlayerInput] = useState<SymbolItem[]>([]);
  const [roundsCompleted, setRoundsCompleted] = useState<number>(0);
  const [correctRounds, setCorrectRounds] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [sessionSummary, setSessionSummary] = useState<GameSummary | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const maxRounds = 3; // 3 rounds per session

  // Sequence length by level: Level 1 = 2, Level 2 = 3, Level 3 = 4, Level 4 = 5
  const sequenceLength = Math.min(2 + (difficulty - 1), 5);

  const generateSequence = () => {
    const seq: SymbolItem[] = [];
    for (let i = 0; i < sequenceLength; i++) {
      const randomSymbol = SYMBOLS_POOL[Math.floor(Math.random() * SYMBOLS_POOL.length)];
      seq.push(randomSymbol);
    }
    return seq;
  };

  const playSequence = async (seq: SymbolItem[]) => {
    setPhase('watching');
    setActiveHighlightIndex(null);
    setPlayerInput([]);

    // Brief initial delay
    await new Promise(r => setTimeout(r, 600));

    for (let i = 0; i < seq.length; i++) {
      if (isPaused) break;
      soundEffects.playTap();
      setActiveHighlightIndex(i);
      speak(seq[i].name);
      await new Promise(r => setTimeout(r, 1200));
      setActiveHighlightIndex(null);
      await new Promise(r => setTimeout(r, 400));
    }

    setPhase('player_turn');
    speak(t.games.sequenceRecall.yourTurn);
  };

  const startNewRound = () => {
    const newSeq = generateSequence();
    setSequence(newSeq);
    playSequence(newSeq);
  };

  useEffect(() => {
    startNewRound();
  }, [difficulty]);

  const handleSymbolClick = async (symbol: SymbolItem) => {
    if (phase !== 'player_turn' || isPaused) return;

    soundEffects.playTap();
    const newInput = [...playerInput, symbol];
    setPlayerInput(newInput);

    // Verify current step
    const currentIndex = newInput.length - 1;
    if (sequence[currentIndex].id !== symbol.id) {
      // Step mistake - gentle feedback
      setPhase('feedback');
      speak('That was a good attempt. Let us try again.');
      setTimeout(() => {
        handleRoundFinish(false);
      }, 1500);
      return;
    }

    // If whole sequence matched successfully!
    if (newInput.length === sequence.length) {
      soundEffects.playSuccess();
      setPhase('feedback');
      speak('Wonderful! You remembered the whole sequence.');
      setTimeout(() => {
        handleRoundFinish(true);
      }, 1500);
    }
  };

  const handleRoundFinish = async (wasSuccessful: boolean) => {
    const nextRound = roundsCompleted + 1;
    setRoundsCompleted(nextRound);
    if (wasSuccessful) {
      setCorrectRounds(prev => prev + 1);
    }

    if (nextRound >= maxRounds) {
      // Complete game
      await handleGameCompletion(wasSuccessful ? correctRounds + 1 : correctRounds);
    } else {
      startNewRound();
    }
  };

  const handleReplayHint = () => {
    if (phase !== 'player_turn' || isPaused) return;
    setHintsUsed(prev => prev + 1);
    speak('Watching sequence again...');
    playSequence(sequence);
  };

  const handleGameCompletion = async (finalCorrect: number) => {
    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const accuracy = Math.round((finalCorrect / maxRounds) * 100);

    const history = await repo.getPatientSessions(patientUserId);
    const adaptation = AdaptationEngine.evaluateDifficulty('sequence-recall', difficulty, history);

    const newSession: GameSession = {
      id: 'sess-' + Date.now(),
      patient_user_id: patientUserId,
      game_id: 'sequence-recall',
      started_at: new Date(startTimeRef.current).toISOString(),
      ended_at: new Date().toISOString(),
      status: 'completed',
      difficulty_start: difficulty,
      difficulty_end: adaptation.recommendedLevel,
      questions_attempted: maxRounds,
      correct_answers: finalCorrect,
      hints_used: hintsUsed,
      completion_rate: accuracy,
      average_response_time_ms: Math.round((duration * 1000) / maxRounds),
      sync_status: 'synced',
    };

    await repo.recordSession(newSession);

    await repo.updatePersonalization(patientUserId, {
      last_adaptation_reason: adaptation.reason,
    });

    setSessionSummary({
      sessionId: newSession.id,
      gameId: 'sequence-recall',
      gameName: 'Sequence Recall',
      startedAt: newSession.started_at,
      endedAt: newSession.ended_at!,
      difficultyLevel: difficulty,
      totalQuestions: maxRounds,
      correctAnswers: finalCorrect,
      accuracy,
      hintsUsed,
      durationSeconds: duration,
      adaptationReason: adaptation.reason,
      newDifficultyLevel: adaptation.recommendedLevel,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Bar */}
      <div className={`p-4 sm:p-6 rounded-3xl flex flex-wrap items-center justify-between gap-4 border shadow-soft ${
        highContrast ? 'bg-white border-2 border-black text-black' : 'bg-white/80 border-teal-100'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-teal-950 font-serif">
              {t.games.sequenceRecall.title}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              Level {difficulty} ({sequenceLength} items)
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Round {roundsCompleted + 1} of {maxRounds} · {t.games.sequenceRecall.instruction}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => speak(t.games.sequenceRecall.instruction)}
            title="Read instructions"
            className="p-3 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 transition-colors cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>

          <button
            onClick={handleReplayHint}
            disabled={phase !== 'player_turn'}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Replay Pattern</span>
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

      {/* Sequence Display Area */}
      <div className={`p-8 rounded-3xl border shadow-card flex flex-col items-center justify-center min-h-[380px] ${
        highContrast ? 'bg-white border-4 border-black' : 'bg-gradient-to-b from-teal-50/40 to-slate-50 border-teal-100'
      }`}>
        
        {/* State Banner */}
        <div className="mb-6 text-center">
          {phase === 'watching' && (
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-teal-100 text-teal-900 font-bold text-lg animate-pulse">
              <Sparkles className="w-5 h-5 text-teal-700" />
              {t.games.sequenceRecall.watching}
            </div>
          )}
          {phase === 'player_turn' && (
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-amber-100 text-amber-900 font-bold text-lg">
              <CheckCircle className="w-5 h-5 text-amber-700" />
              {t.games.sequenceRecall.yourTurn}
            </div>
          )}
          {phase === 'feedback' && (
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-slate-200 text-slate-800 font-bold text-lg">
              Checking sequence...
            </div>
          )}
        </div>

        {/* Highlight Sequence Cards */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
          {sequence.map((symbol, idx) => {
            const isHighlighted = activeHighlightIndex === idx;
            const isFilledByPlayer = playerInput.length > idx;

            return (
              <div
                key={idx}
                className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl flex flex-col items-center justify-center border-2 transition-all duration-300 ${
                  isHighlighted
                    ? 'scale-110 shadow-elderly border-teal-600 bg-teal-50 ring-4 ring-teal-400'
                    : isFilledByPlayer
                    ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                    : 'bg-white border-slate-200'
                }`}
              >
                <span className="text-3xl sm:text-4xl select-none">
                  {isHighlighted || isFilledByPlayer ? symbol.icon : '❔'}
                </span>
                <span className="text-xs font-semibold text-slate-500 mt-1">
                  Step {idx + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Clickable Tap Options for the Player */}
        <div className="w-full max-w-xl">
          <p className="text-center text-sm font-semibold text-slate-600 mb-3">
            Tap the symbols in the order they appeared:
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {SYMBOLS_POOL.map(sym => (
              <button
                key={sym.id}
                onClick={() => handleSymbolClick(sym)}
                disabled={phase !== 'player_turn'}
                className={`touch-target-elderly p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  phase === 'player_turn'
                    ? 'bg-white hover:bg-teal-50 border-slate-300 hover:border-teal-500 shadow-soft active:scale-95'
                    : 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-3xl select-none">{sym.icon}</span>
                <span className="text-xs font-bold text-slate-700 text-center leading-tight">
                  {sym.name}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Summary Modal */}
      {sessionSummary && (
        <GameSummaryModal
          summary={sessionSummary}
          onPlayAgain={() => {
            setSessionSummary(null);
            setRoundsCompleted(0);
            setCorrectRounds(0);
            setDifficulty(sessionSummary.newDifficultyLevel);
            startNewRound();
          }}
          onReturnHome={onExit}
        />
      )}

    </div>
  );
};
