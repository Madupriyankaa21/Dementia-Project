import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';
import { PersonalMemory } from '../types/database';

describe('AI-Based Personalized Memory Assistance with Progressive Hints', () => {
  beforeEach(() => {
    repo.resetToSeedData();
  });

  const testMemory: PersonalMemory = {
    memory_id: 'pmem-test-01',
    patient_id: 'PID-2026-001',
    image_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    person_name: 'Priya',
    relationship: 'Daughter',
    personal_story: 'Priya used to visit her grandmother every Sunday and spend time cooking together.',
    hint_1: 'This person is someone very close to you.',
    hint_2: 'This person is part of your family.',
    hint_3: 'This person is your daughter.',
    created_at: '2026-10-15T10:00:00Z',
    updated_at: '2026-10-15T10:00:00Z',
  };

  it('1. Generates 5-stage conversational prompts strictly grounded in caregiver data', () => {
    const questions = repo.generateAIMemoryQuestions(testMemory);

    expect(questions.stage_1.question).toBe('Do you recognize this person?');
    expect(questions.stage_1.options).toContain('Yes, I remember');
    expect(questions.stage_1.options).toContain('Show me a hint');

    expect(questions.stage_2.question).toBe('Do you remember who this might be?');
    expect(questions.stage_2.options).toContain('Show next hint');

    expect(questions.stage_3.question).toBe('Can you remember which family member this person is?');
    expect(questions.stage_4.question).toBe('Do you remember their name?');

    expect(questions.stage_5.revealed_title).toBe('This is Priya, your Daughter.');
    expect(questions.stage_5.supportive_message).toContain('That’s okay if you couldn’t remember');
  });

  it('2. Preserves caregiver hints word-for-word exactly without rewriting or paraphrasing', () => {
    const questions = repo.generateAIMemoryQuestions(testMemory);

    // Exact word-for-word identity checks
    expect(questions.stage_2.caregiver_hint_exact).toBe('This person is someone very close to you.');
    expect(questions.stage_3.caregiver_hint_exact).toBe('This person is part of your family.');
    expect(questions.stage_4.caregiver_hint_exact).toBe('This person is your daughter.');
  });

  it('3. Performs dementia-friendly forgiving fuzzy answer matching for name and relationship', () => {
    // Exact name
    const v1 = repo.verifyPatientMemoryAnswer('Priya', testMemory);
    expect(v1.is_correct).toBe(true);
    expect(v1.matched_field).toBe('name');

    // Case-insensitive with whitespace
    const v2 = repo.verifyPatientMemoryAnswer('   priya   ', testMemory);
    expect(v2.is_correct).toBe(true);

    // Relationship matching
    const v3 = repo.verifyPatientMemoryAnswer('my daughter', testMemory);
    expect(v3.is_correct).toBe(true);
    expect(v3.matched_field).toBe('relationship');

    // Assamese / Bengali suffix or combined string
    const v4 = repo.verifyPatientMemoryAnswer('Daughter Priya', testMemory);
    expect(v4.is_correct).toBe(true);
  });

  it('4. Responds gently without discouraging the patient on incorrect answers', () => {
    const v = repo.verifyPatientMemoryAnswer('Unknown Stranger', testMemory);
    expect(v.is_correct).toBe(false);
    expect(v.message).toBe('That’s okay! Would you like another hint?');
  });

  it('5. Successfully records and retrieves interaction telemetry in Memory_Interactions', async () => {
    const logged = await repo.logMemoryInteraction({
      patient_id: 'PID-2026-001',
      memory_id: testMemory.memory_id,
      question_stage: 2,
      patient_answer: 'Someone close',
      hints_viewed: 1,
      answer_revealed: false,
    });

    expect(logged.interaction_id).toBeDefined();
    expect(logged.question_stage).toBe(2);
    expect(logged.hints_viewed).toBe(1);

    const history = await repo.getMemoryInteractions('PID-2026-001', testMemory.memory_id);
    expect(history.length).toBeGreaterThan(0);
    expect(history[0].question_stage).toBe(2);
  });

  it('6. Caregiver updates to hints and stories reflect immediately in the session', async () => {
    const created = await repo.createPersonalMemory({
      patient_id: 'PID-2026-001',
      person_name: 'Anita',
      relationship: 'Niece',
      personal_story: 'Anita brings sweet pithas during Magh Bihu.',
      hint_1: 'Original Hint 1',
      hint_2: 'Original Hint 2',
      hint_3: 'Original Hint 3',
      image_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600',
    });

    // Caregiver updates hint 1
    await repo.updatePersonalMemory(created.memory_id, {
      hint_1: 'Updated Hint: This is your favorite niece who loves Bihu.',
    });

    const refreshedList = await repo.getPersonalMemories('PID-2026-001');
    const updated = refreshedList.find(m => m.memory_id === created.memory_id);

    expect(updated).toBeDefined();
    expect(updated?.hint_1).toBe('Updated Hint: This is your favorite niece who loves Bihu.');

    const aiPrompt = repo.generateAIMemoryQuestions(updated!);
    expect(aiPrompt.stage_2.caregiver_hint_exact).toBe('Updated Hint: This is your favorite niece who loves Bihu.');
  });
});

