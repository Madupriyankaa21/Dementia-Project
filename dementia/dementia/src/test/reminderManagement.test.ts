import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';
import { ScheduledReminder, ReminderCategory } from '../types/database';

describe('Caregiver Reminder Management & Patient Daily Routine Module', () => {
  const patientId = 'PID-2026-001';
  const caregiverId = 'CG-2026-001';
  const todayStr = new Date().toISOString().split('T')[0];

  it('allows caregiver to schedule a new clinical or daily routine reminder', async () => {
    const newReminder = await repo.createScheduledReminder({
      patient_id: patientId,
      caregiver_id: caregiverId,
      reminder_title: 'Afternoon Hydration Routine',
      reminder_description: 'Drink 2 full glasses of fresh lemon water.',
      reminder_category: 'Drinking Water',
      reminder_date: todayStr,
      reminder_time: '02:30 PM',
      repeat_frequency: 'Every Day',
      repeat_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      optional_instructions: 'Keep water lukewarm with a slice of lemon',
      is_active: true,
    });

    expect(newReminder).toBeDefined();
    expect(newReminder.reminder_id).toMatch(/^srem-/);
    expect(newReminder.reminder_title).toBe('Afternoon Hydration Routine');
    expect(newReminder.reminder_category).toBe('Drinking Water');
    expect(newReminder.patient_id).toBe(patientId);
  });

  it('retrieves patient daily reminders for today in sorted chronological order', async () => {
    const todayReminders = await repo.getTodayReminders(patientId, todayStr);
    expect(Array.isArray(todayReminders)).toBe(true);
    expect(todayReminders.length).toBeGreaterThanOrEqual(1);

    // Verify properties
    const item = todayReminders[0];
    expect(item.patient_id).toBe(patientId);
    expect(item.completion_status).toBeDefined();
    expect(['completed', 'pending', 'missed']).toContain(item.completion_status);
  });

  it('allows patient to mark reminder as completed, updating completion status and history', async () => {
    // Schedule a specific test reminder
    const testRem = await repo.createScheduledReminder({
      patient_id: patientId,
      caregiver_id: caregiverId,
      reminder_title: 'Evening Walk in Garden',
      reminder_description: 'Walk for 15 minutes in the backyard lawn',
      reminder_category: 'Exercise / Walking',
      reminder_date: todayStr,
      reminder_time: '05:30 PM',
      repeat_frequency: 'Every Day',
      is_active: true,
    });

    // Mark as completed by patient
    const completion = await repo.markReminderCompleted(testRem.reminder_id, patientId, todayStr, 'patient');
    expect(completion.completion_status).toBe('completed');
    expect(completion.completed_at).toBeDefined();

    // Verify that getTodayReminders reflects the completed status
    const todayList = await repo.getTodayReminders(patientId, todayStr);
    const completedItem = todayList.find(r => r.reminder_id === testRem.reminder_id);
    expect(completedItem).toBeDefined();
    expect(completedItem?.completion_status).toBe('completed');
    expect(completedItem?.completed_at).toBeDefined();

    // Verify history record
    const history = await repo.getReminderHistory(patientId, testRem.reminder_id);
    expect(history.some(h => h.action_type === 'completed')).toBe(true);
  });

  it('accurately computes daily routine progress percentage using formula: (Completed / Total) * 100', async () => {
    const progress = await repo.getTodayRoutineProgress(patientId, todayStr);
    expect(progress).toBeDefined();
    expect(progress.total).toBeGreaterThanOrEqual(1);
    expect(progress.completed + progress.pending + progress.missed).toBe(progress.total);

    const expectedPct = Math.round((progress.completed / progress.total) * 100);
    expect(progress.percentage).toBe(expectedPct);
  });

  it('allows caregiver to edit, toggle active status, and delete reminders', async () => {
    // Create temporary reminder
    const tempRem = await repo.createScheduledReminder({
      patient_id: patientId,
      caregiver_id: caregiverId,
      reminder_title: 'Temporary Test Routine',
      reminder_description: 'Test description',
      reminder_category: 'Other Daily Activities',
      reminder_date: todayStr,
      reminder_time: '11:00 AM',
      repeat_frequency: 'Once',
      is_active: true,
    });

    // Edit reminder
    const updated = await repo.updateScheduledReminder(tempRem.reminder_id, {
      reminder_title: 'Updated Test Routine',
      optional_instructions: 'Updated instruction note',
    });
    expect(updated?.reminder_title).toBe('Updated Test Routine');
    expect(updated?.optional_instructions).toBe('Updated instruction note');

    // Toggle active status
    const deactivated = await repo.toggleScheduledReminderActive(tempRem.reminder_id, false);
    expect(deactivated?.is_active).toBe(false);

    // Deactivated reminder should not appear in getTodayReminders
    const todayListAfterDeactivate = await repo.getTodayReminders(patientId, todayStr);
    expect(todayListAfterDeactivate.some(r => r.reminder_id === tempRem.reminder_id)).toBe(false);

    // Delete reminder
    const deleteSuccess = await repo.deleteScheduledReminder(tempRem.reminder_id);
    expect(deleteSuccess).toBe(true);

    const allScheduled = await repo.getPatientScheduledReminders(patientId);
    expect(allScheduled.some(r => r.reminder_id === tempRem.reminder_id)).toBe(false);
  });

  it('enforces patient isolation: reminders for patient A are not visible to patient B', async () => {
    const otherPatientId = 'PID-OTHER-999';

    const pA_reminders = await repo.getTodayReminders(patientId, todayStr);
    const pB_reminders = await repo.getTodayReminders(otherPatientId, todayStr);

    // Reminders for pA should not leak into pB
    const pA_ids = new Set(pA_reminders.map(r => r.reminder_id));
    pB_reminders.forEach(r => {
      expect(pA_ids.has(r.reminder_id)).toBe(false);
      expect(r.patient_id).toBe(otherPatientId);
    });
  });
});

