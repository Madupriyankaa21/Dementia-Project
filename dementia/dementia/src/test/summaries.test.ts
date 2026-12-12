import { describe, it, expect } from 'vitest';
import { AnalyticsSummarizer } from '../lib/ai/summaries';
import { GameSession } from '../types/database';

describe('AnalyticsSummarizer (Evidence-Linked Caregiver Summaries)', () => {
  it('should handle zero historical sessions cleanly with no fabricated data', () => {
    const summary = AnalyticsSummarizer.generateSummary('Bhaben', []);
    expect(summary.engagementLevel).toBe('low');
    expect(summary.observations[0]).toContain('No completed game sessions recorded');
    expect(summary.evidenceText).toContain('Zero session telemetry available');
  });

  it('should accurately calculate completed sessions and highlight top category from real database records', () => {
    const sessions: GameSession[] = [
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
        hints_used: 1,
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
        correct_answers: 3,
        hints_used: 0,
        completion_rate: 80,
        average_response_time_ms: 3200,
        sync_status: 'synced',
      },
      {
        id: 's3',
        patient_user_id: 'p1',
        game_id: 'cultural-quiz',
        started_at: '2026-10-16T10:00:00Z',
        status: 'completed',
        difficulty_start: 1,
        difficulty_end: 1,
        questions_attempted: 5,
        correct_answers: 5,
        hints_used: 1,
        completion_rate: 100,
        average_response_time_ms: 2800,
        sync_status: 'synced',
      },
    ];

    const summary = AnalyticsSummarizer.generateSummary('Bhaben', sessions, 14);
    expect(summary.mostEngagedCategory).toBe('Picture Matching');
    expect(summary.observations[0]).toContain('3 completed sessions');
    expect(summary.evidenceText).toContain('Calculated from 3 database records');
  });
});
