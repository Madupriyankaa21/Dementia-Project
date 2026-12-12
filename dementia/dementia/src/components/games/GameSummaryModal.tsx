import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Clock, CheckCircle, Lightbulb, ArrowRight, Home, Sparkles } from 'lucide-react';
import { GameSummary } from '../../types/games';
import { AccessibleButton } from '../common/AccessibleButton';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface GameSummaryModalProps {
  summary: GameSummary;
  onPlayAgain: () => void;
  onReturnHome?: () => void;
  onExit?: () => void;
}

export const GameSummaryModal: React.FC<GameSummaryModalProps> = ({
  summary,
  onPlayAgain,
  onReturnHome,
  onExit,
}) => {
  const handleExit = onReturnHome || onExit || (() => {});
  const { t, highContrast, speak } = useAccessibility();

  useEffect(() => {
    // Gentle celebration fanfare and soft confetti
    soundEffects.playFanfare();
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#0d9488', '#f59e0b', '#10b981'],
        disableForReducedMotion: true,
      });
    } catch {}

    const praiseMessage = `${t.games.summary.wellDone} You completed ${summary.gameName} with ${summary.accuracy}% accuracy.`;
    speak(praiseMessage);
  }, [summary]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className={`max-w-xl w-full rounded-3xl p-6 sm:p-8 shadow-elderly border transition-all ${
        highContrast ? 'bg-white border-4 border-black text-black' : 'bg-white border-teal-100 text-slate-800'
      }`}>
        
        {/* Top Trophy & Praise */}
        <div className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-inner">
            <Trophy className="w-10 h-10 animate-bounce" />
          </div>
          <h2 className="text-3xl font-extrabold font-serif text-teal-950">
            {t.games.summary.wellDone}
          </h2>
          <p className="text-slate-600 text-lg">
            {t.games.summary.warmPraise}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
          <div className="bg-teal-50/70 p-3.5 rounded-2xl text-center border border-teal-100">
            <CheckCircle className="w-6 h-6 text-teal-600 mx-auto mb-1" />
            <div className="text-2xl font-black text-teal-900">{summary.accuracy}%</div>
            <div className="text-xs text-teal-700 font-medium">{t.games.summary.accuracy}</div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-2xl text-center border border-slate-200">
            <Clock className="w-6 h-6 text-slate-600 mx-auto mb-1" />
            <div className="text-2xl font-black text-slate-900">{summary.durationSeconds}s</div>
            <div className="text-xs text-slate-600 font-medium">{t.games.summary.timeSpent}</div>
          </div>

          <div className="bg-amber-50/70 p-3.5 rounded-2xl text-center border border-amber-100">
            <Sparkles className="w-6 h-6 text-amber-600 mx-auto mb-1" />
            <div className="text-2xl font-black text-amber-900">Lvl {summary.difficultyLevel}</div>
            <div className="text-xs text-amber-700 font-medium">{t.games.summary.levelReached}</div>
          </div>

          <div className="bg-emerald-50/70 p-3.5 rounded-2xl text-center border border-emerald-100">
            <Lightbulb className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
            <div className="text-2xl font-black text-emerald-900">{summary.hintsUsed}</div>
            <div className="text-xs text-emerald-700 font-medium">Hints Used</div>
          </div>
        </div>

        {/* Adaptive Rationale Box */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 mb-6">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-800 uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-teal-600" />
            Adaptive Difficulty Feedback
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {summary.adaptationReason}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <AccessibleButton
            variant="primary"
            size="lg"
            onClick={onPlayAgain}
            className="flex-1"
            icon={<ArrowRight className="w-5 h-5" />}
          >
            {t.games.summary.playAnother}
          </AccessibleButton>
          <AccessibleButton
            variant="outline"
            size="lg"
            onClick={handleExit}
            className="flex-1"
            icon={<Home className="w-5 h-5" />}
          >
            {t.games.summary.backToHome}
          </AccessibleButton>
        </div>

      </div>
    </div>
  );
};
