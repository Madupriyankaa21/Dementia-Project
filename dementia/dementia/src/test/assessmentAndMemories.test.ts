import { describe, it, expect, beforeEach } from 'vitest';
import { AssessmentEngine, ASSESSMENT_QUESTIONS } from '../lib/ai/assessmentEngine';
import { hashPassword, verifyPassword, generatePatientId } from '../lib/auth/security';
import { repo } from '../lib/db/repository';

describe('New Feature 1: Patient Security & Cognitive Assessment', () => {
  it('generates unique, well-formatted Patient IDs', () => {
    const id1 = generatePatientId();
    const id2 = generatePatientId();
    expect(id1).toMatch(/^PID-\d{4}-\d{4}$/);
    expect(id2).toMatch(/^PID-\d{4}-\d{4}$/);
    expect(id1).not.toBe(id2);
  });

  it('hashes passwords securely and verifies correctly', async () => {
    const pass = 'ElderCare#2026';
    const hash = await hashPassword(pass);
    expect(hash).toBeDefined();
    expect(hash.length).toBeGreaterThan(10);

    const isMatch = await verifyPassword(pass, hash);
    expect(isMatch).toBe(true);

    const isWrong = await verifyPassword('WrongPassword', hash);
    expect(isWrong).toBe(false);
  });

  it('calculates assessment scores across 5 categories accurately', () => {
    const patientId = 'PID-TEST-001';
    const assessmentId = 'asmt-test-001';

    // Submit all correct answers
    const allCorrectAnswers: Record<string, string> = {};
    for (const q of ASSESSMENT_QUESTIONS) {
      allCorrectAnswers[q.id] = q.correctAnswerId;
    }

    const { record, answers } = AssessmentEngine.calculateAssessment(
      patientId,
      assessmentId,
      allCorrectAnswers
    );

    expect(record.total_score).toBe(ASSESSMENT_QUESTIONS.length);
    expect(record.percentage).toBe(100);
    expect(record.memory_score).toBe(100);
    expect(record.attention_score).toBe(100);
    expect(record.recognition_score).toBe(100);
    expect(record.problem_solving_score).toBe(100);
    expect(record.logical_thinking_score).toBe(100);
    expect(answers.length).toBe(ASSESSMENT_QUESTIONS.length);
  });

  it('generates score-based deterministic game recommendations', () => {
    const patientId = 'PID-TEST-002';
    // Low memory, high attention assessment record
    const mockRecord = {
      assessment_id: 'asmt-001',
      patient_id: patientId,
      total_score: 5,
      percentage: 50,
      memory_score: 40,
      attention_score: 100,
      recognition_score: 50,
      problem_solving_score: 50,
      logical_thinking_score: 50,
      assessment_date: new Date().toISOString(),
    };

    const recs = AssessmentEngine.generateRecommendations(patientId, mockRecord);
    expect(recs.length).toBeGreaterThanOrEqual(3);

    // Should recommend picture-matching at Beginner level because memory is low (40%)
    const memRec = recs.find(r => r.game_id === 'picture-matching');
    expect(memRec).toBeDefined();
    expect(memRec?.difficulty_level).toBe('Beginner');
    expect(memRec?.recommendation_reason).toContain('memory recall score was 40%');
  });

  it('handles patient registration, prevents duplicates, and verifies authentication', async () => {
    const testEmail = `test.elder.${Date.now()}@example.com`;
    const testUsername = `elder_${Date.now()}`;

    const regResult = await repo.registerPatient({
      full_name: 'Hemanta Kumar',
      age: 72,
      gender: 'Male',
      email: testEmail,
      phone: '+91 98640 99999',
      username: testUsername,
      password_plain: 'myPass123',
      emergency_contact: 'Sunita (Daughter): +91 98640 88888',
      preferred_language: 'as',
    });

    expect(regResult.success).toBe(true);
    expect(regResult.patient).toBeDefined();
    expect(regResult.patient?.patient_id).toMatch(/^PID-\d{4}-\d{4}$/);

    // Duplicate check
    const dupResult = await repo.registerPatient({
      full_name: 'Duplicate Elder',
      age: 70,
      gender: 'Male',
      email: testEmail,
      phone: '+91 98640 00000',
      username: `another_${Date.now()}`,
      password_plain: 'pass123',
      emergency_contact: 'None',
    });
    expect(dupResult.success).toBe(false);
    expect(dupResult.error).toContain('already exists');

    // Authenticate with correct password
    const authSuccess = await repo.authenticatePatient(testUsername, 'myPass123');
    expect(authSuccess.success).toBe(true);
    expect(authSuccess.patient?.full_name).toBe('Hemanta Kumar');

    // Authenticate with wrong password
    const authFail = await repo.authenticatePatient(testUsername, 'WrongPassword');
    expect(authFail.success).toBe(false);
  });
});

describe('New Feature 2: Personalized Memories with Progressive Hints', () => {
  it('creates personal memory cards with 3 progressive hints', async () => {
    const patientId = 'PID-2026-001';

    const memory = await repo.createPersonalMemory({
      patient_id: patientId,
      person_name: 'Rupa Hazarika',
      relationship: 'Sister (ভনী)',
      personal_story: 'Rupa brings fresh pitha sweets during Magh Bihu every winter.',
      hint_1: 'This is someone in your family who shares your childhood memories.',
      hint_2: 'She brings traditional pitha sweets during the winter harvest.',
      hint_3: 'Her name begins with R — she is your sister, Rupa.',
      image_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    });

    expect(memory.memory_id).toBeDefined();
    expect(memory.hint_1).toBe('This is someone in your family who shares your childhood memories.');
    expect(memory.hint_2).toBe('She brings traditional pitha sweets during the winter harvest.');
    expect(memory.hint_3).toBe('Her name begins with R — she is your sister, Rupa.');

    // Fetch memories for this patient
    const list = await repo.getPersonalMemories(patientId);
    expect(list.some(m => m.person_name === 'Rupa Hazarika')).toBe(true);

    // Test recordMemoryView and history
    await repo.recordMemoryView(patientId, memory.memory_id);
    const hist = await repo.getMemoryHistory(patientId);
    expect(hist.some(h => h.memory_id === memory.memory_id)).toBe(true);
  });
});

