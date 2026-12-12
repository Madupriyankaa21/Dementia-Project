import { describe, it, expect } from 'vitest';
import { AdaptationEngine } from '../lib/ai/adaptationEngine';
import { GameSession } from '../types/database';

describe('AdaptationEngine (SIH26003 Deterministic Difficulty Scaling)', () => {
  it('should maintain initial baseline level when no historical sessions exist', () => {
    const evaluation = AdaptationEngine.evaluateDifficulty('picture-matching', 1, []);
    expect(evaluation.recommendedLevel).toBe(1);
    expect(evaluation.reason).toContain('Starting with warm baseline');
  });

  it('should step up difficulty when patient achieves >=85% accuracy and <=1 hints across recent sessions', () => {
    const recentSessions: GameSession[] = [
      {
        id: 's1',
        patient_user_id: 'p1',
        game_id: 'picture-matching',
        started_at: '2026-10-18T10:00:00Z',
        status: 'completed',
        difficulty_start: 1,
        difficulty_end: 1,
        questions_attempted: 4,
        correct_answers: 4,
        hints_used: 0,
        completion_rate: 100,
        average_response_time_ms: 3000,
        sync_status: 'synced',
      },
      {
        id: 's2',
        patient_user_id: 'p1',
        game_id: 'picture-matching',
        started_at: '2026-10-17T10:00:00Z',
        status: 'completed',
        difficulty_start: 1,
        difficulty_end: 1,
        questions_attempted: 4,
        correct_answers: 4,
        hints_used: 1,
        completion_rate: 90,
        average_response_time_ms: 3200,
        sync_status: 'synced',
      },
    ];

    const evaluation = AdaptationEngine.evaluateDifficulty('picture-matching', 1, recentSessions);
    expect(evaluation.recommendedLevel).toBe(2);
    expect(evaluation.reason).toContain('Promoted to Level 2');
  });

  it('should step down difficulty when patient experiences difficulty (<55% accuracy or >=2.5 hints)', () => {
    const recentSessions: GameSession[] = [
      {
        id: 's1',
        patient_user_id: 'p1',
        game_id: 'sequence-recall',
        started_at: '2026-10-18T10:00:00Z',
        status: 'completed',
        difficulty_start: 2,
        difficulty_end: 2,
        questions_attempted: 4,
        correct_answers: 1,
        hints_used: 3,
        completion_rate: 45,
        average_response_time_ms: 6000,
        sync_status: 'synced',
      },
      {
        id: 's2',
        patient_user_id: 'p1',
        game_id: 'sequence-recall',
        started_at: '2026-10-17T10:00:00Z',
        status: 'completed',
        difficulty_start: 2,
        difficulty_end: 2,
        questions_attempted: 4,
        correct_answers: 2,
        hints_used: 3,
        completion_rate: 50,
        average_response_time_ms: 5500,
        sync_status: 'synced',
      },
    ];

    const evaluation = AdaptationEngine.evaluateDifficulty('sequence-recall', 2, recentSessions);
    expect(evaluation.recommendedLevel).toBe(1);
    expect(evaluation.reason).toContain('Eased to Level 1');
  });

  it('should respect maximum level boundary (Level 4)', () => {
    const perfectSessions: GameSession[] = [
      {
        id: 's1',
        patient_user_id: 'p1',
        game_id: 'cultural-quiz',
        started_at: '2026-10-18T10:00:00Z',
        status: 'completed',
        difficulty_start: 4,
        difficulty_end: 4,
        questions_attempted: 5,
        correct_answers: 5,
        hints_used: 0,
        completion_rate: 100,
        average_response_time_ms: 2500,
        sync_status: 'synced',
      },
      {
        id: 's2',
        patient_user_id: 'p1',
        game_id: 'cultural-quiz',
        started_at: '2026-10-17T10:00:00Z',
        status: 'completed',
        difficulty_start: 4,
        difficulty_end: 4,
        questions_attempted: 5,
        correct_answers: 5,
        hints_used: 0,
        completion_rate: 100,
        average_response_time_ms: 2400,
        sync_status: 'synced',
      },
    ];

    const evaluation = AdaptationEngine.evaluateDifficulty('cultural-quiz', 4, perfectSessions);
    expect(evaluation.recommendedLevel).toBe(4);
    expect(evaluation.reason).toContain('Mastery sustained at Level 4');
  });
});
