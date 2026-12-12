// SmritiNER - Evidence-Linked Caregiver Analytics Summarizer
// Translates real database session records into transparent, non-diagnostic caregiver summaries.

import { GameSession } from '../../types/database';
import { PatientAnalyticsSummary, CategoryPerformance } from '../../types/analytics';

export class AnalyticsSummarizer {
  public static generateSummary(
    patientName: string,
    sessions: GameSession[],
    daysPeriod: number = 14
  ): PatientAnalyticsSummary['generatedClinicalSummary'] {
    if (!sessions || sessions.length === 0) {
      return {
        periodDescription: `Last ${daysPeriod} days`,
        engagementLevel: 'low',
        mostEngagedCategory: 'None yet',
        observations: [
          'No completed game sessions recorded during this evaluation period.',
          'Recommendation: Guide patient through a Level 1 Picture Matching or Cultural Quiz session to establish initial baseline.',
        ],
        suggestedFocus: 'Gentle onboarding and familiarization with the touchscreen interface.',
        evidenceText: 'Zero session telemetry available in active local/cloud database.',
      };
    }

    const completed = sessions.filter(s => s.status === 'completed');
    const abandoned = sessions.filter(s => s.status === 'abandoned');
    const totalSessions = sessions.length;

    // Category tallies
    const categoryCounts: Record<string, number> = {};
    const categoryAccuracy: Record<string, { totalAcc: number; count: number }> = {};

    completed.forEach(s => {
      categoryCounts[s.game_id] = (categoryCounts[s.game_id] || 0) + 1;
      if (!categoryAccuracy[s.game_id]) {
        categoryAccuracy[s.game_id] = { totalAcc: 0, count: 0 };
      }
      categoryAccuracy[s.game_id].totalAcc += s.completion_rate;
      categoryAccuracy[s.game_id].count += 1;
    });

    // Find most engaged game
    let topGameId = 'picture-matching';
    let topCount = 0;
    Object.entries(categoryCounts).forEach(([gameId, count]) => {
      if (count > topCount) {
        topCount = count;
        topGameId = gameId;
      }
    });

    const gameNameMap: Record<string, string> = {
      'picture-matching': 'Picture Matching',
      'sequence-recall': 'Sequence Recall',
      'object-recognition': 'Everyday Object Recognition',
      'cultural-quiz': 'Cultural Reminiscence Quiz',
    };

    const mostEngagedCategory = gameNameMap[topGameId] || topGameId;

    // Overall accuracy and hint trend
    const avgAccuracy = completed.length > 0
      ? Math.round(completed.reduce((a, b) => a + b.completion_rate, 0) / completed.length)
      : 0;

    const totalHints = completed.reduce((a, b) => a + b.hints_used, 0);
    const avgHints = completed.length > 0 ? (totalHints / completed.length).toFixed(1) : '0';

    // Engagement level classification
    let engagementLevel: 'high' | 'moderate' | 'low' = 'moderate';
    if (completed.length >= 7) engagementLevel = 'high';
    else if (completed.length <= 2) engagementLevel = 'low';

    // Build evidence-based observations
    const observations: string[] = [];

    // Observation 1: Frequency & Consistency
    observations.push(
      `Patient engaged in ${completed.length} completed sessions (${abandoned.length} paused/abandoned) across the past ${daysPeriod} days.`
    );

    // Observation 2: Category Preference & Recall
    if (topCount > 0) {
      const catStats = categoryAccuracy[topGameId];
      const catAcc = catStats ? Math.round(catStats.totalAcc / catStats.count) : 0;
      observations.push(
        `Highest affinity shown for ${mostEngagedCategory} (${topCount} sessions), maintaining an average completion accuracy of ${catAcc}%.`
      );
    }

    // Observation 3: Hint Reliance
    if (Number(avgHints) > 2.0) {
      observations.push(
        `Patient requested an average of ${avgHints} hints per session, indicating that visual/verbal cues provided comfortable reassurance.`
      );
    } else {
      observations.push(
        `Self-directed play was observed with low hint dependence (average ${avgHints} hints per session).`
      );
    }

    // Suggested Caregiver Focus
    let suggestedFocus = 'Continue daily balanced routine with regular positive reinforcement.';
    if (abandoned.length >= 2) {
      suggestedFocus = 'Noticeable pauses occurred during longer sessions; consider shortening activity blocks to 5-minute intervals.';
    } else if (avgAccuracy >= 80) {
      suggestedFocus = 'Patient demonstrates strong recall for regional cultural symbols; consider introducing new family memory cards in the album.';
    }

    // Explicit Evidence Text citing database counts
    const evidenceText = `Calculated from ${totalSessions} database records (${completed.length} completed, avg accuracy: ${avgAccuracy}%, avg hints: ${avgHints}) over the evaluated period.`;

    return {
      periodDescription: `Last ${daysPeriod} days`,
      engagementLevel,
      mostEngagedCategory,
      observations,
      suggestedFocus,
      evidenceText,
    };
  }
}
