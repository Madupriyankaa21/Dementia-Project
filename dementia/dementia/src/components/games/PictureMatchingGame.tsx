import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Lightbulb, 
  RotateCcw, 
  Pause, 
  Play, 
  XCircle, 
  Check, 
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { GameSummaryModal } from './GameSummaryModal';
import { GameSummary, CardItem } from '../../types/games';
import { GameSession, GameEvent } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';
import { AdaptationEngine } from '../../lib/ai/adaptationEngine';

// Rich Northeast India Cultural Card Deck
const CULTURAL_CARDS: CardItem[] = [
  {
    id: 'c1',
    key: 'jaapi',
    name: 'Jaapi',
    regionalName: 'জাপি (Jaapi)',
    category: 'Craft',
    icon: '👒',
    description: 'Conical woven bamboo hat decorated with red cloth and mirrors.',
    audioPrompt: 'Jaapi, the traditional conical bamboo hat of Assam.',
  },
  {
    id: 'c2',
    key: 'pepa',
    name: 'Pepa Horn',
    regionalName: 'পেঁপা (Pepa)',
    category: 'Music',
    icon: '🎺',
    description: 'Melodious wind instrument made from buffalo horn played during Bihu.',
    audioPrompt: 'Pepa, the melodious buffalo horn flute.',
  },
  {
    id: 'c3',
    key: 'rhino',
    name: 'One-Horned Rhino',
    regionalName: 'কাজিৰঙাৰ গঁড়',
    category: 'Fauna',
    icon: '🦏',
    description: 'The pride of Kaziranga National Park in the Brahmaputra valley.',
    audioPrompt: 'The majestic one-horned rhinoceros of Kaziranga.',
  },
  {
    id: 'c4',
    key: 'tea_leaf',
    name: 'Assam Tea Leaf',
    regionalName: 'অসমৰ চাহপাত',
    category: 'Nature',
    icon: '🍃',
    description: 'Two leaves and a bud hand-plucked in lush heritage tea gardens.',
    audioPrompt: 'Fresh green Assam tea leaves.',
  },
  {
    id: 'c5',
    key: 'dhol',
    name: 'Bihu Dhol',
    regionalName: 'বিহু ঢোল',
    category: 'Music',
    icon: '🥁',
    description: 'Two-sided wooden drum that sets the vibrant heartbeat of Rongali Bihu.',
    audioPrompt: 'The Bihu Dhol drum.',
  },
  {
    id: 'c6',
    key: 'lotus',
    name: 'Loktak Lotus',
    regionalName: 'পদ্ম ফুল',
    category: 'Flora',
    icon: '🪷',
    description: 'Serene water lily floating in the tranquil waters of Loktak Lake.',
    audioPrompt: 'Pink lotus flower from Loktak lake.',
  },
];

interface PictureMatchingGameProps {
  patientUserId: string;
  initialDifficulty?: number;
  onExit: () => void;
}

interface TileState {
  instanceId: string;
  card: CardItem;
  isFlipped: boolean;
  isMatched: boolean;
}

export const PictureMatchingGame: React.FC<PictureMatchingGameProps> = ({
  patientUserId,
  initialDifficulty = 1,
  onExit,
}) => {
  const { t, speak, highContrast, language } = useAccessibility();

  const [difficulty, setDifficulty] = useState<number>(initialDifficulty);
  const [tiles, setTiles] = useState<TileState[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairsCount, setMatchedPairsCount] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [sessionSummary, setSessionSummary] = useState<GameSummary | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const timerIntervalRef = useRef<any>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Initialize Game Board based on Level
  // Level 1: 2 pairs (4 cards)
  // Level 2: 3 pairs (6 cards)
  // Level 3: 4 pairs (8 cards)
  // Level 4: 6 pairs (12 cards)
  const pairCounts = [2, 3, 4, 6];
  const requiredPairs = pairCounts[Math.min(difficulty - 1, pairCounts.length - 1)];

  const startNewRound = () => {
    const selectedCards = [...CULTURAL_CARDS].slice(0, requiredPairs);
    const deck: TileState[] = [];

    selectedCards.forEach((card, idx) => {
      deck.push({
        instanceId: `${card.key}-1`,
        card,
        isFlipped: false,
        isMatched: false,
      });
      deck.push({
        instanceId: `${card.key}-2`,
        card,
        isFlipped: false,
        isMatched: false,
      });
    });

    // Shuffle deck
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    setTiles(deck);
    setFlippedIndices([]);
    setMatchedPairsCount(0);
    setAttempts(0);
    setHintsUsed(0);
    setIsPaused(false);
    setElapsedSeconds(0);
    startTimeRef.current = Date.now();
  };

  useEffect(() => {
    startNewRound();
  }, [difficulty]);

  // Timer
  useEffect(() => {
    if (!isPaused && !sessionSummary) {
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [isPaused, sessionSummary]);

  // Read instructions on start
  useEffect(() => {
    speak(`${t.games.pictureMatching.title}. ${t.games.pictureMatching.instruction}`);
  }, []);

  const handleTileClick = (index: number) => {
    if (isPaused || sessionSummary) return;
    if (tiles[index].isFlipped || tiles[index].isMatched) return;
    if (flippedIndices.length >= 2) return;

    soundEffects.playTap();

    const newFlipped = [...flippedIndices, index];
    const updatedTiles = [...tiles];
    updatedTiles[index].isFlipped = true;
    setTiles(updatedTiles);
    setFlippedIndices(newFlipped);

    // If 2 tiles are flipped, check for match
    if (newFlipped.length === 2) {
      setAttempts(prev => prev + 1);
      const [firstIdx, secondIdx] = newFlipped;
      const firstTile = updatedTiles[firstIdx];
      const secondTile = updatedTiles[secondIdx];

      if (firstTile.card.key === secondTile.card.key) {
        // MATCH!
        soundEffects.playSuccess();
        firstTile.isMatched = true;
        secondTile.isMatched = true;
        const newMatched = matchedPairsCount + 1;
        setMatchedPairsCount(newMatched);
        setFlippedIndices([]);

        // Speak card name
        speak(`${firstTile.card.name}`);

        // Check if all matched
        if (newMatched === requiredPairs) {
          handleGameCompletion();
        }
      } else {
        // NO MATCH: Flip back smoothly after short pause
        setTimeout(() => {
          firstTile.isFlipped = false;
          secondTile.isFlipped = false;
          setTiles([...updatedTiles]);
          setFlippedIndices([]);
        }, 1100);
      }
    }
  };

  // Hint: briefly reveals one matching unrevealed pair
  const handleUseHint = () => {
    if (isPaused || sessionSummary) return;
    soundEffects.playTap();
    setHintsUsed(prev => prev + 1);

    const unmatched = tiles
      .map((tile, idx) => ({ tile, idx }))
      .filter(item => !item.tile.isMatched);

    if (unmatched.length >= 2) {
      const targetCardKey = unmatched[0].tile.card.key;
      const pairIndices = unmatched
        .filter(item => item.tile.card.key === targetCardKey)
        .map(item => item.idx);

      // Temporarily reveal pair
      const tempTiles = [...tiles];
      pairIndices.forEach(idx => {
        tempTiles[idx].isFlipped = true;
      });
      setTiles(tempTiles);
      speak(`Hint: here is a matching pair.`);

      setTimeout(() => {
        const revertTiles = [...tiles];
        pairIndices.forEach(idx => {
          if (!revertTiles[idx].isMatched) {
            revertTiles[idx].isFlipped = false;
          }
        });
        setTiles(revertTiles);
      }, 1600);
    }
  };

  const handleGameCompletion = async () => {
    const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const accuracy = attempts > 0 ? Math.min(100, Math.round((requiredPairs / attempts) * 100)) : 100;

    // Fetch historical sessions to run deterministic adaptation
    const history = await repo.getPatientSessions(patientUserId);
    const adaptation = AdaptationEngine.evaluateDifficulty('picture-matching', difficulty, history);

    // Create session record
    const newSession: GameSession = {
      id: 'sess-' + Date.now(),
      patient_user_id: patientUserId,
      game_id: 'picture-matching',
      started_at: new Date(startTimeRef.current).toISOString(),
      ended_at: new Date().toISOString(),
      status: 'completed',
      difficulty_start: difficulty,
      difficulty_end: adaptation.recommendedLevel,
      questions_attempted: requiredPairs,
      correct_answers: requiredPairs,
      hints_used: hintsUsed,
      completion_rate: accuracy,
      average_response_time_ms: Math.round((duration * 1000) / Math.max(1, attempts)),
      sync_status: 'synced',
    };

    await repo.recordSession(newSession);

    // Update personalization settings
    await repo.updatePersonalization(patientUserId, {
      last_adaptation_reason: adaptation.reason,
    });

    setSessionSummary({
      sessionId: newSession.id,
      gameId: 'picture-matching',
      gameName: 'Picture Matching',
      startedAt: newSession.started_at,
      endedAt: newSession.ended_at!,
      difficultyLevel: difficulty,
      totalQuestions: requiredPairs,
      correctAnswers: requiredPairs,
      accuracy,
      hintsUsed,
      durationSeconds: duration,
      adaptationReason: adaptation.reason,
      newDifficultyLevel: adaptation.recommendedLevel,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Header Bar */}
      <div className={`p-4 sm:p-6 rounded-3xl flex flex-wrap items-center justify-between gap-4 border shadow-soft ${
        highContrast ? 'bg-white border-2 border-black text-black' : 'bg-white/80 border-teal-100'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-teal-950 font-serif">
              {t.games.pictureMatching.title}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              Level {difficulty}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            {t.games.pictureMatching.instruction}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => speak(t.games.pictureMatching.instruction)}
            title="Read instructions aloud"
            className="p-3 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 transition-colors cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>

          <button
            onClick={handleUseHint}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Hint ({hintsUsed})</span>
          </button>

          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title={isPaused ? "Resume" : "Pause"}
          >
            {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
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

      {/* Game Play Area */}
      <div className={`relative min-h-[420px] p-6 rounded-3xl border shadow-card flex items-center justify-center ${
        highContrast ? 'bg-white border-4 border-black' : 'bg-gradient-to-b from-teal-50/40 to-amber-50/20 border-teal-100'
      }`}>
        
        {isPaused ? (
          <div className="text-center py-12 space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Activity Paused</h2>
            <p className="text-slate-600">Take a breath, relax, and press Resume when you are ready.</p>
            <AccessibleButton
              variant="primary"
              size="lg"
              onClick={() => setIsPaused(false)}
              icon={<Play className="w-5 h-5" />}
            >
              Resume Game
            </AccessibleButton>
          </div>
        ) : (
          <div className={`grid gap-4 sm:gap-6 w-full max-w-2xl mx-auto ${
            tiles.length <= 4 
              ? 'grid-cols-2 max-w-md' 
              : tiles.length <= 6 
              ? 'grid-cols-2 sm:grid-cols-3' 
              : 'grid-cols-2 sm:grid-cols-4'
          }`}>
            {tiles.map((tile, idx) => {
              const isVisible = tile.isFlipped || tile.isMatched;

              return (
                <button
                  key={tile.instanceId}
                  onClick={() => handleTileClick(idx)}
                  disabled={tile.isMatched}
                  aria-label={isVisible ? tile.card.name : `Hidden Card ${idx + 1}`}
                  className={`touch-target-elderly h-36 sm:h-44 rounded-3xl p-3 flex flex-col items-center justify-center border-2 transition-all duration-200 cursor-pointer ${
                    tile.isMatched
                      ? 'bg-emerald-50 border-emerald-400 opacity-90 scale-95 shadow-sm'
                      : isVisible
                      ? 'bg-white border-teal-500 shadow-elderly scale-100'
                      : highContrast
                      ? 'bg-black text-white border-black hover:bg-slate-900'
                      : 'bg-white hover:bg-teal-50/80 border-slate-300 shadow-soft hover:shadow-card'
                  }`}
                >
                  {isVisible ? (
                    <div className="flex flex-col items-center justify-center text-center space-y-2 animate-in zoom-in-75 duration-150">
                      <span className="text-5xl sm:text-6xl drop-shadow-sm select-none">
                        {tile.card.icon}
                      </span>
                      <span className="font-bold text-sm sm:text-base text-slate-800 leading-tight">
                        {language === 'en' ? tile.card.name : (tile.card.regionalName || tile.card.name)}
                      </span>
                      {tile.isMatched && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-bold">
                          <Check className="w-3.5 h-3.5" /> Matched
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center select-none">
                      <Sparkles className="w-8 h-8 text-teal-500/70 mb-1" />
                      <span className="text-xs font-semibold text-slate-400">Tap to Reveal</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

      </div>

      {/* Completion Modal */}
      {sessionSummary && (
        <GameSummaryModal
          summary={sessionSummary}
          onPlayAgain={() => {
            setSessionSummary(null);
            setDifficulty(sessionSummary.newDifficultyLevel);
            startNewRound();
          }}
          onReturnHome={onExit}
        />
      )}

    </div>
  );
};
