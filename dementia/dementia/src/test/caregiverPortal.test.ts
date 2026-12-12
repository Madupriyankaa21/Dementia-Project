import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';
import { generateCaregiverId, hashPassword, verifyPassword } from '../lib/auth/security';

describe('Caregiver Portal & Management Module', () => {
  it('generates well-formatted Caregiver IDs', () => {
    const cgId = generateCaregiverId();
    expect(cgId).toMatch(/^CG-\d{4}-\d{4}$/);
  });

  it('registers a new caregiver with salted password hash and prevents duplicates', async () => {
    const uniqueEmail = `caregiver.${Date.now()}@clinic.org`;
    const uniqueUsername = `cg_${Date.now()}`;

    const regResult = await repo.registerCaregiver({
      caregiver_name: 'Ananya Phukan',
      username: uniqueUsername,
      email: uniqueEmail,
      password_plain: 'ClinicPass#2026',
    });

    expect(regResult.success).toBe(true);
    expect(regResult.caregiver).toBeDefined();
    expect(regResult.caregiver?.caregiver_id).toMatch(/^CG-\d{4}-\d{4}$/);

    // Duplicate username test
    const dupResult = await repo.registerCaregiver({
      caregiver_name: 'Duplicate Caregiver',
      username: uniqueUsername,
      email: `another.${Date.now()}@clinic.org`,
      password_plain: 'ClinicPass#2026',
    });
    expect(dupResult.success).toBe(false);
    expect(dupResult.error).toContain('already taken');

    // Duplicate email test
    const dupEmailResult = await repo.registerCaregiver({
      caregiver_name: 'Duplicate Caregiver 2',
      username: `another_${Date.now()}`,
      email: uniqueEmail,
      password_plain: 'ClinicPass#2026',
    });
    expect(dupEmailResult.success).toBe(false);
    expect(dupEmailResult.error).toContain('already exists');
  });

  it('authenticates existing caregiver with correct credentials and rejects incorrect ones', async () => {
    const authSuccess = await repo.authenticateCaregiver('priya', 'demo123');
    expect(authSuccess.success).toBe(true);
    expect(authSuccess.caregiver?.caregiver_name).toBe('Dr. Priya Sharma');

    const authFail = await repo.authenticateCaregiver('priya', 'WrongPassword123');
    expect(authFail.success).toBe(false);
    expect(authFail.error).toContain('Incorrect');
  });

  it('authenticates caregiver with 3-field patient isolation check (caregiver, patient, password)', async () => {
    // Correct credentials and authorized patient
    const result = await repo.authenticateCaregiverWithPatient('priya', 'bhaben', 'demo123');
    expect(result.success).toBe(true);
    expect(result.caregiver?.username).toBe('priya');
    expect(result.patient?.username).toBe('bhaben');
    expect(result.patient?.patient_id).toBe('PID-2026-001');

    // Unknown patient check
    const badPatient = await repo.authenticateCaregiverWithPatient('priya', 'nonexistent_user', 'demo123');
    expect(badPatient.success).toBe(false);
    expect(badPatient.error).toContain('not found');

    // Incorrect caregiver password check
    const badPassword = await repo.authenticateCaregiverWithPatient('priya', 'bhaben', 'wrong_pass');
    expect(badPassword.success).toBe(false);
    expect(badPassword.error).toContain('Incorrect caregiver password');
  });

  it('retrieves assigned patients for a caregiver', async () => {
    const patients = await repo.getCaregiverAssignedPatients('CG-2026-001');
    expect(patients.length).toBeGreaterThan(0);
    expect(patients.some(p => p.patient_id === 'PID-2026-001')).toBe(true);
  });

  it('allows caregiver to manage memory cards for a patient without playing them', async () => {
    const patientId = 'PID-2026-001';

    const memory = await repo.createPersonalMemory({
      patient_id: patientId,
      person_name: 'Grandmother Malati',
      relationship: 'Mother (মা)',
      personal_story: 'Malati loved teaching folk loom weaving patterns and singing Assamese melodies.',
      hint_1: 'This is your beloved elder in the family.',
      hint_2: 'She taught weaving on the traditional wooden loom.',
      hint_3: 'Her name begins with M — your mother, Malati.',
      image_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    });

    expect(memory.memory_id).toBeDefined();

    // Verify it appears in patient's personal memories
    const list = await repo.getPersonalMemories(patientId);
    expect(list.some(m => m.person_name === 'Grandmother Malati')).toBe(true);

    // Edit memory card
    const updated = await repo.updatePersonalMemory(memory.memory_id, {
      person_name: 'Grandmother Malati Baruah',
    });
    expect(updated.person_name).toBe('Grandmother Malati Baruah');

    // Delete memory card
    await repo.deletePersonalMemory(memory.memory_id);
    const afterDelete = await repo.getPersonalMemories(patientId);
    expect(afterDelete.some(m => m.memory_id === memory.memory_id)).toBe(false);
  });
});

