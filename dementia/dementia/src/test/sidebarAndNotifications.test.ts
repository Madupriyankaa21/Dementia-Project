import { describe, it, expect, beforeEach } from 'vitest';
import { repo } from '../lib/db/repository';
import { NORTHEAST_STATES_LIST, NORTHEAST_STATES_DATA } from '../lib/heritage/northeastHeritageData';
import { languageNames } from '../lib/i18n';

describe('CogniCare Vertical Left Sidebar, Notifications & Complete Northeast Heritage', () => {
  beforeEach(() => {
    repo.resetToSeedData();
  });

  describe('Module 1: 14 Vertical Navigation Items & Accessibility Config', () => {
    it('has all 10 regional languages supported in language settings configuration', () => {
      const keys = Object.keys(languageNames);
      expect(keys).toContain('as');  // Assamese
      expect(keys).toContain('nyi'); // Nyishi (Arunachal Pradesh)
      expect(keys).toContain('mni'); // Manipuri
      expect(keys).toContain('kha'); // Khasi (Meghalaya)
      expect(keys).toContain('lus'); // Mizo (Mizoram)
      expect(keys).toContain('nag'); // Nagamese / Ao (Nagaland)
      expect(keys).toContain('kok'); // Kokborok (Tripura)
      expect(keys).toContain('ne');  // Nepali (Sikkim)
      expect(keys).toContain('hi');  // Hindi
      expect(keys).toContain('en');  // English
      expect(keys.length).toBe(10);
    });

    it('verifies that registered patient and caregiver demo profiles exist with unique IDs', async () => {
      const patients = await repo.getRegisteredPatients();
      expect(patients.length).toBeGreaterThan(0);
      const bhaben = patients.find(p => p.username === 'bhaben');
      expect(bhaben).toBeDefined();
      expect(bhaben?.patient_id).toBe('PID-2026-001');

      const caregiver = await repo.getCaregiverByUsernameOrEmail('priya');
      expect(caregiver).toBeDefined();
      expect(caregiver?.caregiver_id).toBe('CG-2026-001');
    });
  });

  describe('Module 2 & 4: In-App Notification System & Automatic Caregiver Alerts', () => {
    it('seeds and retrieves notifications for patient and caregiver', async () => {
      const patientNotifs = await repo.getNotifications('PID-2026-001', 'PID-2026-001', 'patient');
      expect(patientNotifs.length).toBeGreaterThan(0);

      const unreadCount = await repo.getUnreadNotificationCount('PID-2026-001', 'PID-2026-001', 'patient');
      expect(unreadCount).toBeGreaterThanOrEqual(0);
    });

    it('creates, marks read, and marks all notifications as read properly', async () => {
      const newNotif = repo.createNotificationSync({
        user_id: 'PID-2026-001',
        patient_id: 'PID-2026-001',
        notification_message: 'Time for evening tea and light walk',
        notification_type: 'due_reminder',
        reminder_title: 'Evening Routine',
        scheduled_time: '05:00 PM',
        is_read: false
      });

      expect(newNotif.notification_id).toBeDefined();
      expect(newNotif.is_read).toBe(false);

      // Mark single notification as read
      const markSuccess = await repo.markNotificationAsRead(newNotif.notification_id);
      expect(markSuccess).toBe(true);

      const list = await repo.getNotifications('PID-2026-001', 'PID-2026-001', 'patient');
      const updated = list.find(n => n.notification_id === newNotif.notification_id);
      expect(updated?.is_read).toBe(true);

      // Create another unread notification
      repo.createNotificationSync({
        user_id: 'PID-2026-001',
        patient_id: 'PID-2026-001',
        notification_message: 'Water hydration reminder',
        notification_type: 'due_reminder',
        is_read: false
      });

      // Mark all read
      await repo.markAllNotificationsAsRead('PID-2026-001', 'PID-2026-001', 'patient');
      const unreadAfter = await repo.getUnreadNotificationCount('PID-2026-001', 'PID-2026-001', 'patient');
      expect(unreadAfter).toBe(0);
    });

    it('automatically generates a caregiver notification when patient completes a reminder', async () => {
      const patientId = 'PID-2026-001';
      const today = new Date().toISOString().split('T')[0];
      const reminders = await repo.getPatientScheduledReminders(patientId);
      expect(reminders.length).toBeGreaterThan(0);

      const rem = reminders[0];
      // Patient completes reminder
      await repo.markReminderCompleted(rem.reminder_id, patientId, today, 'patient');

      // Check caregiver notifications
      const caregiverNotifs = await repo.getNotifications('CG-2026-001', patientId, 'caregiver');
      const completedNotif = caregiverNotifs.find(n =>
        n.notification_type === 'reminder_completed' && n.reminder_id === rem.reminder_id
      );

      expect(completedNotif).toBeDefined();
      expect(completedNotif?.notification_message).toContain('completed');
      expect(completedNotif?.notification_message).toContain(rem.reminder_title);
    });

    it('triggers due reminder notifications without generating duplicate alerts', async () => {
      const patientId = 'PID-2026-001';
      // First trigger
      const firstTrigger = await repo.triggerDueReminderNotifications(patientId);
      expect(Array.isArray(firstTrigger)).toBe(true);

      // Immediate second trigger should not duplicate
      const secondTrigger = await repo.triggerDueReminderNotifications(patientId);
      expect(secondTrigger.length).toBe(0);
    });

    it('acknowledging a reminder does not mark it completed', async () => {
      const patientId = 'PID-2026-001';
      const today = new Date().toISOString().split('T')[0];
      const reminders = await repo.getPatientScheduledReminders(patientId);
      expect(reminders.length).toBeGreaterThan(0);
      // Pick a pending/uncompleted reminder like srem-003 or srem-004
      const rem = reminders.find(r => r.reminder_id === 'srem-003') || reminders[2];

      await repo.acknowledgeReminder(rem.reminder_id, patientId, today);

      const todayList = await repo.getTodayReminders(patientId, today);
      const target = todayList.find(r => r.reminder_id === rem.reminder_id);
      expect(target).toBeDefined();
      expect(target?.acknowledged_at).toBeDefined();
      // Status should remain pending or missed until explicitly completed
      expect(target?.completion_status).not.toBe('completed');
    });
  });

  describe('Module 6-10: Explore Northeast Heritage – All Eight States', () => {
    it('covers all eight Northeast Indian states in NORTHEAST_STATES_LIST', () => {
      expect(NORTHEAST_STATES_LIST.length).toBe(8);
      const stateIds = NORTHEAST_STATES_LIST.map(s => s.id);

      expect(stateIds).toContain('assam');
      expect(stateIds).toContain('arunachal-pradesh');
      expect(stateIds).toContain('manipur');
      expect(stateIds).toContain('meghalaya');
      expect(stateIds).toContain('mizoram');
      expect(stateIds).toContain('nagaland');
      expect(stateIds).toContain('tripura');
      expect(stateIds).toContain('sikkim');
    });

    it('associates each state with its correct regional language and distinct photographs', () => {
      const expectedMapping: Record<string, string> = {
        'assam': 'Assamese',
        'arunachal-pradesh': 'Nyishi',
        'manipur': 'Manipuri',
        'meghalaya': 'Khasi',
        'mizoram': 'Mizo',
        'nagaland': 'Ao and Nagamese',
        'tripura': 'Kokborok',
        'sikkim': 'Nepali'
      };

      const cardImages = new Set<string>();

      for (const [stateId, expectedLang] of Object.entries(expectedMapping)) {
        const state = NORTHEAST_STATES_DATA[stateId];
        expect(state).toBeDefined();
        expect(state.language).toBe(expectedLang);
        expect(state.name).toBeDefined();
        expect(state.cardImage).toBeDefined();
        expect(state.cardImage.length).toBeGreaterThan(10);
        // Verify distinct photograph
        expect(cardImages.has(state.cardImage)).toBe(false);
        cardImages.add(state.cardImage);
      }
    });

    it('validates that each state contains all 5 required heritage sections', () => {
      for (const state of NORTHEAST_STATES_LIST) {
        // Section A: About the Place
        expect(state.about).toBeDefined();
        expect(state.about.overview.length).toBeGreaterThan(20);
        expect(state.about.landmarks.length).toBeGreaterThan(10);
        expect(state.about.interestingFacts.length).toBeGreaterThan(0);

        // Section B: Famous Places
        expect(state.attractions.length).toBeGreaterThanOrEqual(2);
        for (const attr of state.attractions) {
          expect(attr.name).toBeDefined();
          expect(attr.description.length).toBeGreaterThan(10);
        }

        // Section C: Famous Festivals
        expect(state.festivals.length).toBeGreaterThanOrEqual(2);
        for (const fest of state.festivals) {
          expect(fest.name).toBeDefined();
          expect(fest.description.length).toBeGreaterThan(10);
        }

        // Section D: Cultural Heritage
        expect(state.culture).toBeDefined();
        expect(state.culture.clothing.length).toBeGreaterThan(10);
        expect(state.culture.dance.length).toBeGreaterThan(10);
        expect(state.culture.food.length).toBeGreaterThan(10);
        expect(state.culture.handicrafts.length).toBeGreaterThan(10);

        // Section E: Image Gallery with captions
        expect(state.gallery.length).toBeGreaterThanOrEqual(2);
        for (const item of state.gallery) {
          expect(item.title).toBeDefined();
          expect(item.image).toBeDefined();
          expect(item.caption.length).toBeGreaterThan(5);
        }
      }
    });

    it('resolves alternative aliases for Arunachal Pradesh seamlessly', () => {
      expect(NORTHEAST_STATES_DATA['arunachal-pradesh']).toBeDefined();
      expect(NORTHEAST_STATES_DATA['arunachal']).toBeDefined();
      expect(NORTHEAST_STATES_DATA['arunachal-pradesh'].name).toBe('Arunachal Pradesh');
    });
  });
});
