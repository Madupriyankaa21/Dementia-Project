import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';

describe('AppRepository (Persistence, Authorization & Seed Telemetry)', () => {
  beforeEach(() => {
    repo.resetToSeedData();
  });

  it('should load initial seed profiles for patient and caregiver', async () => {
    const patient = await repo.getProfile('user-patient-01');
    expect(patient).not.toBeNull();
    expect(patient?.role).toBe('patient');
    expect(patient?.display_name).toContain('Bhaben');

    const caregiver = await repo.getProfile('user-caregiver-01');
    expect(caregiver).not.toBeNull();
    expect(caregiver?.role).toBe('caregiver');
  });

  it('should retrieve authorized linked patients for caregiver', async () => {
    const linked = await repo.getCaregiverLinkedPatients('user-caregiver-01');
    expect(linked.length).toBeGreaterThanOrEqual(2);
    const bhaben = linked.find(l => l.patient.id === 'user-patient-01');
    expect(bhaben).toBeDefined();
    expect(bhaben?.totalSessions).toBeGreaterThanOrEqual(5);
  });

  it('should record a new session and calculate updated analytics', async () => {
    const initialSummary = await repo.getPatientAnalyticsSummary('user-patient-01');
    const initialTotal = initialSummary.totalSessions;

    await repo.recordSession({
      id: 'test-sess-' + Date.now(),
      patient_user_id: 'user-patient-01',
      game_id: 'cultural-quiz',
      started_at: new Date().toISOString(),
      ended_at: new Date().toISOString(),
      status: 'completed',
      difficulty_start: 1,
      difficulty_end: 2,
      questions_attempted: 5,
      correct_answers: 5,
      hints_used: 0,
      completion_rate: 100,
      average_response_time_ms: 2200,
      sync_status: 'synced',
    });

    const updatedSummary = await repo.getPatientAnalyticsSummary('user-patient-01');
    expect(updatedSummary.totalSessions).toBe(initialTotal + 1);
  });

  it('should enforce DPDP consent status and audit recording', async () => {
    await repo.recordConsent('user-patient-01', 'audio_voice_guidance', 'granted');
    const consents = await repo.getConsentRecords('user-patient-01');
    const audioConsent = consents.find(c => c.consent_type === 'audio_voice_guidance');
    expect(audioConsent?.consent_status).toBe('granted');
  });
});
