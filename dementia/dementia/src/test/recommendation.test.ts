import { describe, it, expect } from 'vitest';
import { RecommendationEngine } from '../lib/ai/recommendation';
import { PatientProfile } from '../types/database';

describe('RecommendationEngine (Circadian & Preference Aware Recommendations)', () => {
  const mockProfile: PatientProfile = {
    id: 'pp1',
    user_id: 'p1',
    preferred_name: 'Bhaben',
    cultural_preferences: {
      state: 'Assam',
      music: true,
      festivals: ['Bihu'],
      interests: ['Folk Music'],
    },
    accessibility_preferences: {
      textSize: 'large',
      highContrast: false,
      reducedMotion: false,
      audioGuidance: true,
      speechRate: 0.9,
    },
    onboarding_completed: true,
    consent_settings: {
      shareAnalyticsWithCaregiver: true,
      enableAdaptiveDifficulty: true,
      allowGentleReminders: true,
      visionExperimentOptIn: false,
    },
    created_at: '2026-09-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  };

  it('should return 4 recommended activities with explainable reasons', () => {
    const recs = RecommendationEngine.getRecommendations(mockProfile, []);
    expect(recs.length).toBe(4);
    expect(recs[0].gameId).toBeDefined();
    expect(recs[0].reason.length).toBeGreaterThan(10);
  });

  it('should rotate top activity if patient recently played the same game', () => {
    const recs1 = RecommendationEngine.getRecommendations(mockProfile, []);
    const topGameId = recs1[0].gameId;

    // Simulate that user just played topGameId
    const recs2 = RecommendationEngine.getRecommendations(mockProfile, [topGameId]);
    expect(recs2[0].gameId).not.toBe(topGameId);
  });
});
