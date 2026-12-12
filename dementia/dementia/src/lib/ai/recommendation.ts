// SmritiNER - Activity Recommendation Engine
// Suggests optimal cognitive activities based on time of day, recorded cultural interests, and historical fatigue.

import { ActivityRecommendation } from '../../types/analytics';
import { PatientProfile } from '../../types/database';

export class RecommendationEngine {
  public static getRecommendations(
    profile: PatientProfile | null,
    recentGameIds: string[] = []
  ): ActivityRecommendation[] {
    const hour = new Date().getHours();
    const culturalState = profile?.cultural_preferences.state || 'Assam';
    const interests = profile?.cultural_preferences.interests || [];

    // Candidate games pool
    const candidates: ActivityRecommendation[] = [
      {
        gameId: 'picture-matching',
        title: 'Picture Matching',
        regionalTitle: 'ম্যাচিং ছবি (Picture Matching)',
        category: 'visual_memory',
        recommendedDifficulty: 1,
        reason: 'Visual memory stimulation with familiar regional heritage items.',
        estimatedDurationMinutes: 5,
        icon: 'Grid',
        isCulturallyPersonalized: true,
      },
      {
        gameId: 'sequence-recall',
        title: 'Sequence Recall',
        regionalTitle: 'ক্ৰম মনত পেলোৱা (Sequence)',
        category: 'working_memory',
        recommendedDifficulty: 1,
        reason: 'Gentle pattern recognition and sequence recall with soothing pacing.',
        estimatedDurationMinutes: 6,
        icon: 'Sparkles',
        isCulturallyPersonalized: false,
      },
      {
        gameId: 'object-recognition',
        title: 'Everyday Object Recognition',
        regionalTitle: 'দৈনন্দিন বস্তু চিনি উলিওৱা',
        category: 'semantic_recognition',
        recommendedDifficulty: 1,
        reason: `Connects daily household utensils, tea traditions, and crafts from ${culturalState}.`,
        estimatedDurationMinutes: 5,
        icon: 'Coffee',
        isCulturallyPersonalized: true,
      },
      {
        gameId: 'cultural-quiz',
        title: 'Cultural Reminiscence Quiz',
        regionalTitle: 'সাংস্কৃতিক স্মৃতি কুইজ',
        category: 'reminiscence',
        recommendedDifficulty: 1,
        reason: 'Celebrates cherished folk festivals, songs, and landscapes to evoke joyful memories.',
        estimatedDurationMinutes: 8,
        icon: 'Heart',
        isCulturallyPersonalized: true,
      },
    ];

    // Priority ordering based on circadian rhythms and dementia care best practices:
    // Morning (6am - 12pm): Higher alertness -> working & visual memory (Picture Matching, Sequence Recall)
    // Afternoon (12pm - 5pm): Mid-day grounding -> Semantic object recognition (Everyday objects)
    // Evening / Night (5pm+): Sundowning prevention -> Calming cultural reminiscence quiz & serene memories
    let prioritized = [...candidates];

    if (hour >= 6 && hour < 12) {
      prioritized.sort((a, b) => {
        if (a.gameId === 'picture-matching') return -1;
        if (b.gameId === 'picture-matching') return 1;
        return 0;
      });
      prioritized[0].reason = 'Morning peak alertness: ideal time for visual memory pairing and gentle stimulation.';
    } else if (hour >= 12 && hour < 17) {
      prioritized.sort((a, b) => {
        if (a.gameId === 'object-recognition') return -1;
        if (b.gameId === 'object-recognition') return 1;
        return 0;
      });
      prioritized[0].reason = 'Afternoon routine: grounding exercises with familiar household items and tea traditions.';
    } else {
      prioritized.sort((a, b) => {
        if (a.gameId === 'cultural-quiz') return -1;
        if (b.gameId === 'cultural-quiz') return 1;
        return 0;
      });
      prioritized[0].reason = 'Evening calm: warm reminiscence of festivals and heritage to promote relaxation.';
    }

    // If patient played a specific game most recently, rotate to another to avoid cognitive fatigue
    if (recentGameIds.length > 0 && recentGameIds[0] === prioritized[0].gameId) {
      const top = prioritized.shift();
      if (top) prioritized.push(top);
    }

    return prioritized;
  }
}
