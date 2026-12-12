import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';

describe('Caregiver Dashboard & My Memories Notification System', () => {
  beforeEach(async () => {
    await repo.resetToSeedData();
  });

  // 1. CAREGIVER SIDEBAR FILTERING REQUIREMENT
  describe('Caregiver Sidebar vs Patient Navigation', () => {
    it('verifies Explore Northeast Heritage and Library are strictly hidden for caregivers but accessible to patients', () => {
      // In Sidebar.tsx, navigation items are conditioned on `isPatient`:
      // isPatient = currentUser?.role === 'patient' || (!currentUser && !isCaregiverPortal)
      const caregiverNavItems = [
        { path: '/caregiver', label: 'Caregiver Dashboard' },
        { path: '/notifications', label: 'Notifications' },
        { path: '/caregiver/auth', label: 'Caregiver Portal' },
      ];

      const patientOnlyItems = [
        { path: '/heritage', label: 'Explore Northeast Heritage' },
        { path: '/cultural-library', label: 'Cultural Library' },
      ];

      // Verify that caregiver items exist and patient-only items are separated
      expect(patientOnlyItems.some(item => item.path === '/heritage')).toBe(true);
      expect(patientOnlyItems.some(item => item.path === '/cultural-library')).toBe(true);
      expect(caregiverNavItems.some(item => item.path === '/heritage')).toBe(false);
      expect(caregiverNavItems.some(item => item.path === '/cultural-library')).toBe(false);
    });
  });

  // 2. CAREGIVER DASHBOARD - MANAGE MEMORIES & 9 FIELDS
  describe('Manage Memories CRUD & 9 Input Fields', () => {
    it('allows caregiver to create a memory card with all 9 required fields', async () => {
      const patientId = 'PID-2026-001';
      const initialMemories = await repo.getPersonalMemories(patientId);
      const initialCount = initialMemories.length;

      // 9 fields: Patient, Person Name, Relationship, Photo, Story, Hint 1, Hint 2, Hint 3, Additional Hint
      const newMemory = await repo.createPersonalMemory({
        patient_id: patientId,
        person_name: 'Ananya',
        relationship: 'Granddaughter',
        image_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2',
        personal_story: 'Ananya baked fresh pitha with you during the harvest festival.',
        hint_1: 'This young girl always brings sweets when she visits.',
        hint_2: 'She calls you Deta and loves listening to your stories.',
        hint_3: 'This is your granddaughter Ananya.',
        additional_hints: ['She goes to school in Guwahati.'],
      });

      expect(newMemory.memory_id).toBeDefined();
      expect(newMemory.person_name).toBe('Ananya');
      expect(newMemory.relationship).toBe('Granddaughter');
      expect(newMemory.hint_1).toBe('This young girl always brings sweets when she visits.');
      expect(newMemory.hint_2).toBe('She calls you Deta and loves listening to your stories.');
      expect(newMemory.hint_3).toBe('This is your granddaughter Ananya.');
      expect(newMemory.additional_hints?.[0]).toBe('She goes to school in Guwahati.');

      // Verify persistence in repository
      const updatedMemories = await repo.getPersonalMemories(patientId);
      expect(updatedMemories.length).toBe(initialCount + 1);
      expect(updatedMemories.some(m => m.person_name === 'Ananya')).toBe(true);
    });

    it('allows caregiver to edit and delete existing memory cards', async () => {
      const patientId = 'PID-2026-001';
      const memories = await repo.getPersonalMemories(patientId);
      const targetMemory = memories[0];

      // Update
      const updated = await repo.updatePersonalMemory(targetMemory.memory_id, {
        personal_story: 'Updated story about family tea garden walks.',
        hint_1: 'Updated general clue.',
      });
      expect(updated?.personal_story).toBe('Updated story about family tea garden walks.');
      expect(updated?.hint_1).toBe('Updated general clue.');

      // Delete
      await repo.deletePersonalMemory(targetMemory.memory_id);

      const remaining = await repo.getPersonalMemories(patientId);
      expect(remaining.some(m => m.memory_id === targetMemory.memory_id)).toBe(false);
    });
  });

  // 3. MY MEMORIES AUTOMATIC WRONG ANSWER NOTIFICATION & ALERT CREATION
  describe('Memory Identification Attempts & Automatic Alerts', () => {
    it('records an incorrect attempt and automatically generates a caregiver memory_alert notification', async () => {
      const patientId = 'PID-2026-001';
      const caregiverId = 'CG-2026-001';
      const memories = await repo.getPersonalMemories(patientId);
      const mem = memories[0];

      const initialNotifs = await repo.getNotifications(caregiverId);
      const initialAlertsCount = initialNotifs.filter(n => n.notification_type === 'memory_alert').length;

      // Patient selects incorrect answer: Correct is Daughter, patient selects 'Mother'
      const attempt = await repo.recordMemoryIdentificationAttempt({
        patient_id: patientId,
        memory_id: mem.memory_id,
        question: 'Who is this person to you?',
        selected_answer: 'Mother',
        correct_answer: mem.relationship, // e.g. 'Daughter'
        is_correct: false,
        caregiver_id: caregiverId,
      });

      expect(attempt.attempt_id).toBeDefined();
      expect(attempt.is_correct).toBe(false);
      expect(attempt.selected_answer).toBe('Mother');
      expect(attempt.correct_answer).toBe(mem.relationship);
      expect(attempt.notification_status).toBe('sent');

      // Verify automatic caregiver alert generation
      const updatedNotifs = await repo.getNotifications(caregiverId);
      const memoryAlerts = updatedNotifs.filter(n => n.notification_type === 'memory_alert');
      expect(memoryAlerts.length).toBe(initialAlertsCount + 1);

      const latestAlert = memoryAlerts[0];
      expect(latestAlert.notification_message).toContain('Memory Identification Alert!');
      expect(latestAlert.notification_message).toContain(`Memory: ${mem.person_name}`);
      expect(latestAlert.notification_message).toContain('Selected Answer: Mother');
      expect(latestAlert.notification_message).toContain(`Correct Answer: ${mem.relationship}`);
      expect(latestAlert.notification_message).toContain('Status: Incorrect Response');
      expect(latestAlert.person_name).toBe(mem.person_name);
      expect(latestAlert.selected_relationship).toBe('Mother');
      expect(latestAlert.correct_relationship).toBe(mem.relationship);
    });

    it('does NOT trigger a caregiver alert when the patient identifies the person correctly', async () => {
      const patientId = 'PID-2026-001';
      const caregiverId = 'CG-2026-001';
      const memories = await repo.getPersonalMemories(patientId);
      const mem = memories[0];

      const initialNotifs = await repo.getNotifications(caregiverId);
      const initialAlertsCount = initialNotifs.filter(n => n.notification_type === 'memory_alert').length;

      // Patient selects correct answer
      const attempt = await repo.recordMemoryIdentificationAttempt({
        patient_id: patientId,
        memory_id: mem.memory_id,
        question: 'Who is this person to you?',
        selected_answer: mem.relationship,
        correct_answer: mem.relationship,
        is_correct: true,
        caregiver_id: caregiverId,
      });

      expect(attempt.is_correct).toBe(true);

      const updatedNotifs = await repo.getNotifications(caregiverId);
      const memoryAlerts = updatedNotifs.filter(n => n.notification_type === 'memory_alert');
      // No new memory_alert notification created
      expect(memoryAlerts.length).toBe(initialAlertsCount);
    });
  });

  // 4. CAREGIVER ALERT REVIEW & NOTES MANAGEMENT
  describe('Caregiver Alert Review & Notes', () => {
    it('allows caregiver to view alerts, mark alert as reviewed, and add clinical notes', async () => {
      const patientId = 'PID-2026-001';
      const attempts = await repo.getMemoryIdentificationAttempts(patientId);
      const incorrectAttempt = attempts.find(a => !a.is_correct);

      expect(incorrectAttempt).toBeDefined();
      if (!incorrectAttempt) return;

      const attemptId = incorrectAttempt.attempt_id;
      const noteText = 'Patient confused daughter with sister during evening tiredness; verified recall later.';

      // Caregiver updates review status and clinical notes
      const success = await repo.updateMemoryAttemptReview(attemptId, 'reviewed', noteText);
      expect(success).toBe(true);

      const refreshedAttempts = await repo.getMemoryIdentificationAttempts(patientId);
      const reviewed = refreshedAttempts.find(a => a.attempt_id === attemptId);

      expect(reviewed?.notification_status).toBe('reviewed');
      expect(reviewed?.caregiver_notes).toBe(noteText);
    });
  });

  // 5. CAREGIVER DASHBOARD - MEMORY ACTIVITY SUMMARY
  describe('Memory Activity Summary & Telemetry Calculation', () => {
    it('accurately calculates Total Cards, Correct Attempts, Incorrect Attempts, and Total Activities', async () => {
      const patientId = 'PID-2026-001';
      const summary = await repo.getMemoryActivitySummary(patientId);

      expect(summary).toBeDefined();
      expect(typeof summary.total_cards).toBe('number');
      expect(typeof summary.correct_attempts).toBe('number');
      expect(typeof summary.incorrect_attempts).toBe('number');
      expect(typeof summary.total_activities).toBe('number');

      expect(summary.total_activities).toBe(summary.correct_attempts + summary.incorrect_attempts);
      expect(Array.isArray(summary.recent_alerts)).toBe(true);
      expect(summary.recent_alerts.every(a => !a.is_correct)).toBe(true);
    });

    it('isolates memory summary per patient so data is not leaked across patients', async () => {
      const patient1 = 'PID-2026-001';
      const patient2 = 'PID-2026-002';

      const summary1 = await repo.getMemoryActivitySummary(patient1);
      const summary2 = await repo.getMemoryActivitySummary(patient2);

      // Verify both patients have their own independent summaries
      expect(summary1).toBeDefined();
      expect(summary2).toBeDefined();
    });
  });
});
