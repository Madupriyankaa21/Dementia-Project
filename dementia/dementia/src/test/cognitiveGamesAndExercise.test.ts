import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';
import { ExercisePlan, ExerciseSession } from '../types/database';

describe('CogniCare Cognitive Games & Physical Exercise Therapy', () => {
  beforeEach(() => {
    repo.resetToSeedData();
  });

  // =========================================================================
  // 1. GAME CATALOG: Everyday Object Identification & Routine Arrangement
  // =========================================================================
  describe('Game Catalog Verification', () => {
    it('should include Everyday Object Identification and Daily Routine Arrangement in seed catalog', async () => {
      const games = await repo.getGames();
      const objectGame = games.find(g => g.id === 'object-identification');
      const routineGame = games.find(g => g.id === 'routine-arrangement');

      expect(objectGame).toBeDefined();
      expect(objectGame?.name || (objectGame as any)?.title).toBe('Everyday Object Identification');

      expect(routineGame).toBeDefined();
      expect(routineGame?.name || (routineGame as any)?.title).toBe('Daily Routine Arrangement');
    });

    it('should record an Everyday Object Identification gameplay session', async () => {
      const sessionId = 'session-obj-test-' + Date.now();
      await repo.recordGameSession({
        session_id: sessionId,
        id: sessionId,
        patient_id: 'PID-2026-001',
        user_id: 'user-patient-01',
        game_id: 'object-identification',
        score: 95,
        total_questions: 5,
        correct_answers: 5,
        difficulty_level: 'easy',
        duration_seconds: 68,
        played_at: new Date().toISOString()
      });

      const sessions = await repo.getPatientSessions('user-patient-01');
      const recorded = sessions.find(s => s.id === sessionId || (s as any).session_id === sessionId);
      expect(recorded).toBeDefined();
      expect(recorded?.game_id).toBe('object-identification');
    });

    it('should record a Daily Routine Arrangement gameplay session', async () => {
      const sessionId = 'session-rt-test-' + Date.now();
      await repo.recordGameSession({
        session_id: sessionId,
        id: sessionId,
        patient_id: 'PID-2026-001',
        user_id: 'user-patient-01',
        game_id: 'routine-arrangement',
        score: 100,
        total_questions: 4,
        correct_answers: 4,
        difficulty_level: 'medium',
        duration_seconds: 52,
        played_at: new Date().toISOString()
      });

      const sessions = await repo.getPatientSessions('user-patient-01');
      const recorded = sessions.find(s => s.id === sessionId || (s as any).session_id === sessionId);
      expect(recorded).toBeDefined();
      expect(recorded?.game_id).toBe('routine-arrangement');
    });
  });

  // =========================================================================
  // 2. DAILY ROUTINE ARRANGEMENT LOGIC
  // =========================================================================
  describe('Daily Routine Sequencing Logic', () => {
    const routineCards = [
      { id: 'act-wake', name: 'Wake up', order: 1 },
      { id: 'act-brush', name: 'Brush teeth', order: 2 },
      { id: 'act-bath', name: 'Take a bath', order: 3 },
      { id: 'act-dress', name: 'Get dressed', order: 4 },
      { id: 'act-breakfast', name: 'Have breakfast', order: 5 },
      { id: 'act-walk', name: 'Take a walk', order: 6 },
    ];

    it('should verify correct order when cards are in ascending sequence', () => {
      const userCards = [...routineCards].slice(0, 4);
      let isCorrect = true;
      for (let i = 0; i < userCards.length; i++) {
        if (userCards[i].order !== i + 1) {
          isCorrect = false;
          break;
        }
      }
      expect(isCorrect).toBe(true);
    });

    it('should detect incorrect order when cards are swapped', () => {
      // Swap card 0 and card 1
      const swapped = [routineCards[1], routineCards[0], routineCards[2], routineCards[3]];
      let isCorrect = true;
      for (let i = 0; i < swapped.length; i++) {
        if (swapped[i].order !== i + 1) {
          isCorrect = false;
          break;
        }
      }
      expect(isCorrect).toBe(false);
    });

    it('should simulate accessible up/down arrow shifting of cards', () => {
      const currentList = [...routineCards].slice(0, 4); // [Wake, Brush, Bath, Dress]
      
      // Move "Brush teeth" (index 1) UP to index 0
      const moveUp = (list: typeof routineCards, index: number) => {
        if (index <= 0) return list;
        const copy = [...list];
        const temp = copy[index];
        copy[index] = copy[index - 1];
        copy[index - 1] = temp;
        return copy;
      };

      const afterUp = moveUp(currentList, 1);
      expect(afterUp[0].id).toBe('act-brush');
      expect(afterUp[1].id).toBe('act-wake');

      // Move "Brush teeth" (index 0) DOWN to index 1
      const moveDown = (list: typeof routineCards, index: number) => {
        if (index >= list.length - 1) return list;
        const copy = [...list];
        const temp = copy[index];
        copy[index] = copy[index + 1];
        copy[index + 1] = temp;
        return copy;
      };

      const afterDown = moveDown(afterUp, 0);
      expect(afterDown[0].id).toBe('act-wake');
      expect(afterDown[1].id).toBe('act-brush');
    });
  });

  // =========================================================================
  // 3. PHYSICAL EXERCISE THERAPY REPOSITORY & TELEMETRY
  // =========================================================================
  describe('Avatar Physical Exercise Therapy Telemetry & Care Plan', () => {
    it('should retrieve initial seed exercise sessions for patient PID-2026-001', async () => {
      const sessions = await repo.getExerciseSessions('PID-2026-001');
      expect(sessions.length).toBeGreaterThanOrEqual(2);
      expect(sessions[0].patient_id).toBe('PID-2026-001');
      expect(sessions[0].avatar_gender).toBeDefined();
    });

    it('should record a new physical exercise therapy session', async () => {
      const initialSummary = await repo.getExerciseSummary('PID-2026-001');
      const initialCount = initialSummary.totalSessions;

      const newSession: ExerciseSession = {
        session_id: 'EXS-TEST-' + Date.now(),
        patient_id: 'PID-2026-001',
        activity_id: 'seated-hand-raises',
        activity_name: 'Seated Arm & Hand Raises',
        category: 'seated',
        duration_seconds: 360,
        completed_reps: 8,
        target_reps: 8,
        posture_mode: 'seated',
        avatar_gender: 'female',
        completed: true,
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
      };

      await repo.recordExerciseSession(newSession);

      const updatedSessions = await repo.getExerciseSessions('PID-2026-001');
      expect(updatedSessions.length).toBe(initialCount + 1);
      expect(updatedSessions[0].session_id).toBe(newSession.session_id);

      const updatedSummary = await repo.getExerciseSummary('PID-2026-001');
      expect(updatedSummary.totalSessions).toBe(initialCount + 1);
      expect(updatedSummary.totalMinutes).toBeGreaterThanOrEqual(initialSummary.totalMinutes + 6);
    });

    it('should fetch and update caregiver exercise therapy plan', async () => {
      const plan = await repo.getExercisePlan('PID-2026-001');
      expect(plan).not.toBeNull();
      expect(plan?.preferred_category).toBeDefined();

      const updatedPlan: ExercisePlan = {
        plan_id: 'PLAN-PID-2026-001',
        patient_id: 'PID-2026-001',
        caregiver_id: 'CG-2026-001',
        preferred_category: 'stretching',
        target_duration_minutes: 15,
        target_repetitions: 10,
        posture_mode: 'seated',
        difficulty: 'intermediate',
        rest_interval_seconds: 45,
        clinical_notes: 'Focus on gentle shoulder rolls. Maintain steady breathing.',
        is_active: true,
        last_updated: new Date().toISOString(),
      };

      await repo.saveExercisePlan(updatedPlan);

      const retrieved = await repo.getExercisePlan('PID-2026-001');
      expect(retrieved).not.toBeNull();
      expect(retrieved?.preferred_category).toBe('stretching');
      expect(retrieved?.target_duration_minutes).toBe(15);
      expect(retrieved?.target_repetitions).toBe(10);
      expect(retrieved?.rest_interval_seconds).toBe(45);
      expect(retrieved?.clinical_notes).toContain('gentle shoulder rolls');
    });

    it('should accurately calculate exercise summary statistics', async () => {
      const summary = await repo.getExerciseSummary('PID-2026-001');
      expect(summary.totalSessions).toBeGreaterThan(0);
      expect(summary.totalMinutes).toBeGreaterThan(0);
      expect(summary.averageCompletionRate).toBeGreaterThanOrEqual(0);
      expect(summary.averageCompletionRate).toBeLessThanOrEqual(100);
      expect(typeof summary.mostFrequentCategory).toBe('string');
      expect(summary.categoryBreakdown).toBeDefined();
    });
  });
});
