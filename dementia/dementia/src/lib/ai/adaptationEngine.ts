import { GameSession } from '../../types/database';

export interface AdaptationEvaluation {
  currentLevel: number;
  recommendedLevel: number;
  reason: string;
  rollingAccuracy: number;
  rollingHintsAvg: number;
  sessionsEvaluated: number;
  shouldOfferBreak: boolean;
}

export class AdaptationEngine {
  private static MIN_LEVEL = 1;
  private static MAX_LEVEL = 4;
  private static ROLLING_WINDOW_SIZE = 3;

  /**
   * Evaluates historical sessions and computes explainable next difficulty level.
   */
  public static evaluateDifficulty(
    gameId: string,
    currentLevel: number,
    recentSessions: GameSession[]
  ): AdaptationEvaluation {
    // Filter sessions specifically for this game
    const relevantSessions = recentSessions
      .filter(s => s.game_id === gameId && s.status === 'completed')
      .slice(0, this.ROLLING_WINDOW_SIZE);

    if (relevantSessions.length === 0) {
      return {
        currentLevel,
        recommendedLevel: currentLevel,
        reason: 'Starting with warm baseline difficulty level.',
        rollingAccuracy: 100,
        rollingHintsAvg: 0,
        sessionsEvaluated: 0,
        shouldOfferBreak: false,
      };
    }

    // Compute rolling window statistics
    const totalAccuracy = relevantSessions.reduce((acc, s) => acc + s.completion_rate, 0);
    const avgAccuracy = Math.round(totalAccuracy / relevantSessions.length);

    const totalHints = relevantSessions.reduce((acc, s) => acc + s.hints_used, 0);
    const avgHints = parseFloat((totalHints / relevantSessions.length).toFixed(1));

    // Check for fatigue / abandonment signals
    const recentAbandons = recentSessions.filter(s => s.status === 'abandoned').length;
    const shouldOfferBreak = recentAbandons >= 2;

    let recommendedLevel = currentLevel;
    let reason = 'Difficulty maintained to ensure comfortable cognitive engagement.';

    // Deterministic Rule 1: Step Up (Progressive Confidence)
    // At least 2 sessions in window, accuracy >= 85%, and average hints <= 1
    if (relevantSessions.length >= 2 && avgAccuracy >= 85 && avgHints <= 1) {
      if (currentLevel < this.MAX_LEVEL) {
        recommendedLevel = currentLevel + 1;
        reason = `Promoted to Level ${recommendedLevel}: Consistently achieved ${avgAccuracy}% accuracy with minimal hint reliance across recent sessions.`;
      } else {
        reason = `Mastery sustained at Level ${this.MAX_LEVEL}: Patient maintains strong ${avgAccuracy}% accuracy with ease.`;
      }
    }
    // Deterministic Rule 2: Step Down (Low Stress & Gentle Support)
    // If accuracy falls below 55% or patient relied heavily on hints (avg >= 2.5)
    else if (avgAccuracy < 55 || avgHints >= 2.5) {
      if (currentLevel > this.MIN_LEVEL) {
        recommendedLevel = currentLevel - 1;
        reason = `Eased to Level ${recommendedLevel}: Reduced question complexity to prioritize encouragement and stress-free interaction (recent accuracy: ${avgAccuracy}%, hints: ${avgHints}).`;
      } else {
        reason = `Preserving gentle baseline at Level 1: Offering extra visual hints and audio pacing for comfortable play.`;
      }
    } else {
      reason = `Balanced performance observed (${avgAccuracy}% accuracy, ${avgHints} hints). Level ${currentLevel} remains optimal for cognitive stimulation without fatigue.`;
    }

    return {
      currentLevel,
      recommendedLevel,
      reason,
      rollingAccuracy: avgAccuracy,
      rollingHintsAvg: avgHints,
      sessionsEvaluated: relevantSessions.length,
      shouldOfferBreak,
    };
  }
}
