// Analytics & Personalization types

export interface CategoryPerformance {
  category: string;
  categoryLabel: string;
  sessionsCount: number;
  totalAttempts: number;
  correctCount: number;
  accuracyRate: number; // 0 - 100
  averageResponseTimeMs: number;
  averageHintsUsed: number;
}

export interface DailyTrendPoint {
  date: string;
  sessions: number;
  accuracy: number;
  avgResponseTimeMs: number;
  hintsUsed: number;
}

export interface PatientAnalyticsSummary {
  patientId: string;
  totalSessions: number;
  totalMinutesEngaged: number;
  overallAccuracyRate: number;
  categoryBreakdown: CategoryPerformance[];
  dailyTrends: DailyTrendPoint[];
  lastActiveDate: string;
  recentDifficultyChanges: {
    gameId: string;
    gameName: string;
    fromLevel: number;
    toLevel: number;
    reason: string;
    timestamp: string;
  }[];
  generatedClinicalSummary: {
    periodDescription: string;
    engagementLevel: 'high' | 'moderate' | 'low';
    mostEngagedCategory: string;
    observations: string[];
    suggestedFocus: string;
    evidenceText: string;
  };
}

export interface ActivityRecommendation {
  gameId: string;
  title: string;
  regionalTitle: string;
  category: string;
  recommendedDifficulty: number;
  reason: string;
  estimatedDurationMinutes: number;
  icon: string;
  isCulturallyPersonalized: boolean;
}
