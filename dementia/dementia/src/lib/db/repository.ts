// SmritiNER - Primary Hybrid Database Repository
// Automatically provides full persistence with local IndexedDB/Storage backing & sync queue.

import {
  Profile,
  PatientProfile,
  CaregiverProfile,
  CaregiverPatientLink,
  GameDefinition,
  GameSession,
  GameEvent,
  MemoryItem,
  Reminder,
  CaregiverNote,
  PersonalizationSettings,
  CulturalContent,
  ConsentRecord,
  RegisteredPatient,
  AssessmentRecord,
  AssessmentAnswerRecord,
  StoredGameRecommendation,
  PersonalMemory,
  MemoryHistoryRecord,
  MemoryInteractionRecord,
  RegisteredCaregiver,
  CaregiverPatientAssignment,
  ScheduledReminder,
  ReminderCompletion,
  ReminderHistory,
  TodayReminderView,
  DailyRoutineProgress,
  ReminderCategory,
  ReminderRepeatFrequency,
  NotificationItem,
  NotificationType,
  MemoryIdentificationAttempt,
  MemoryActivitySummary,
  ExerciseSession,
  ExercisePlan,
  ExerciseSummary,
  ExerciseDifficulty,
  ExerciseCategory,
} from '../../types/database';

import {
  SEED_PROFILES,
  SEED_PATIENT_PROFILES,
  SEED_CAREGIVER_PROFILES,
  SEED_LINKS,
  SEED_GAMES,
  SEED_SESSIONS,
  SEED_MEMORIES,
  SEED_REMINDERS,
  SEED_CAREGIVER_NOTES,
  SEED_PERSONALIZATION,
  SEED_CULTURAL_CONTENT,
  SEED_CONSENTS,
  SEED_REGISTERED_PATIENTS,
  SEED_ASSESSMENTS,
  SEED_STORED_RECOMMENDATIONS,
  SEED_PERSONAL_MEMORIES,
  SEED_MEMORY_HISTORY,
  SEED_MEMORY_INTERACTIONS,
  SEED_REGISTERED_CAREGIVERS,
  SEED_CAREGIVER_ASSIGNMENTS,
  SEED_SCHEDULED_REMINDERS,
  SEED_REMINDER_COMPLETIONS,
  SEED_REMINDER_HISTORY,
  SEED_NOTIFICATIONS,
  SEED_MEMORY_ATTEMPTS,
  SEED_EXERCISE_SESSIONS,
  SEED_EXERCISE_PLANS,
} from './seedData';

import { localDb } from './indexedDb';
import { AnalyticsSummarizer } from '../ai/summaries';
import { PatientAnalyticsSummary, CategoryPerformance, DailyTrendPoint } from '../../types/analytics';
import { hashPassword, verifyPassword, generatePatientId, generateCaregiverId } from '../auth/security';
import { AssessmentEngine } from '../ai/assessmentEngine';

export class AppRepository {
  private static instance: AppRepository;

  private profiles: Profile[] = [];
  private patientProfiles: PatientProfile[] = [];
  private caregiverProfiles: CaregiverProfile[] = [];
  private links: CaregiverPatientLink[] = [];
  private games: GameDefinition[] = [];
  private sessions: GameSession[] = [];
  private events: GameEvent[] = [];
  private memories: MemoryItem[] = [];
  private reminders: Reminder[] = [];
  private caregiverNotes: CaregiverNote[] = [];
  private personalization: PersonalizationSettings[] = [];
  private culturalContent: CulturalContent[] = [];
  private consents: ConsentRecord[] = [];

  // New Feature 1 & 2 Entities
  private registeredPatients: RegisteredPatient[] = [];
  private assessments: AssessmentRecord[] = [];
  private assessmentAnswers: AssessmentAnswerRecord[] = [];
  private storedRecommendations: StoredGameRecommendation[] = [];
  private personalMemories: PersonalMemory[] = [];
  private memoryHistory: MemoryHistoryRecord[] = [];
  private memoryInteractions: MemoryInteractionRecord[] = [];

  // New Caregiver Portal Entities
  private registeredCaregivers: RegisteredCaregiver[] = [];
  private caregiverAssignments: CaregiverPatientAssignment[] = [];

  // New Reminders & Daily Routine Module
  private scheduledReminders: ScheduledReminder[] = [];
  private reminderCompletions: ReminderCompletion[] = [];
  private reminderHistory: ReminderHistory[] = [];

  // Dedicated Notification System Module
  private notifications: NotificationItem[] = [];

  // Memory Identification Attempts Module
  private memoryAttempts: MemoryIdentificationAttempt[] = [];

  // Physical Exercise Therapy Module
  private exerciseSessions: ExerciseSession[] = [];
  private exercisePlans: ExercisePlan[] = [];

  private isOnline: boolean = true;
  private pendingSyncCount: number = 0;

  private constructor() {
    this.loadState();
    if (typeof window !== 'undefined') {
      this.isOnline = navigator.onLine;
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.syncQueuedData();
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
      });
    }
  }

  public static getInstance(): AppRepository {
    if (!AppRepository.instance) {
      AppRepository.instance = new AppRepository();
    }
    return AppRepository.instance;
  }

  private loadState() {
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('smritiner_repo_state_v2') || localStorage.getItem('smritiner_repo_state_v1');
        if (stored) {
          const parsed = JSON.parse(stored);
          this.profiles = parsed.profiles || SEED_PROFILES;
          this.patientProfiles = parsed.patientProfiles || SEED_PATIENT_PROFILES;
          this.caregiverProfiles = parsed.caregiverProfiles || SEED_CAREGIVER_PROFILES;
          this.links = parsed.links || SEED_LINKS;
          this.games = parsed.games || SEED_GAMES;
          this.sessions = parsed.sessions || SEED_SESSIONS;
          this.events = parsed.events || [];
          this.memories = parsed.memories || SEED_MEMORIES;
          this.reminders = parsed.reminders || SEED_REMINDERS;
          this.caregiverNotes = parsed.caregiverNotes || SEED_CAREGIVER_NOTES;
          this.personalization = parsed.personalization || SEED_PERSONALIZATION;
          this.culturalContent = parsed.culturalContent || SEED_CULTURAL_CONTENT;
          this.consents = parsed.consents || SEED_CONSENTS;

          this.registeredPatients = parsed.registeredPatients || SEED_REGISTERED_PATIENTS;
          this.assessments = parsed.assessments || SEED_ASSESSMENTS;
          this.assessmentAnswers = parsed.assessmentAnswers || [];
          this.storedRecommendations = parsed.storedRecommendations || SEED_STORED_RECOMMENDATIONS;
          this.personalMemories = parsed.personalMemories || SEED_PERSONAL_MEMORIES;
          this.memoryHistory = parsed.memoryHistory || SEED_MEMORY_HISTORY;
          this.memoryInteractions = parsed.memoryInteractions || SEED_MEMORY_INTERACTIONS;

          this.registeredCaregivers = parsed.registeredCaregivers || SEED_REGISTERED_CAREGIVERS;
          this.caregiverAssignments = parsed.caregiverAssignments || SEED_CAREGIVER_ASSIGNMENTS;

          this.scheduledReminders = parsed.scheduledReminders || SEED_SCHEDULED_REMINDERS;
          this.reminderCompletions = parsed.reminderCompletions || SEED_REMINDER_COMPLETIONS;
          this.reminderHistory = parsed.reminderHistory || SEED_REMINDER_HISTORY;
          this.notifications = parsed.notifications || SEED_NOTIFICATIONS;
          this.memoryAttempts = parsed.memoryAttempts || SEED_MEMORY_ATTEMPTS;
          this.exerciseSessions = parsed.exerciseSessions || SEED_EXERCISE_SESSIONS;
          this.exercisePlans = parsed.exercisePlans || SEED_EXERCISE_PLANS;
          return;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached repository, falling back to seed data:', e);
    }

    // Default initialization
    this.resetToSeedData();
  }

  public resetToSeedData() {
    this.profiles = [...SEED_PROFILES];
    this.patientProfiles = [...SEED_PATIENT_PROFILES];
    this.caregiverProfiles = [...SEED_CAREGIVER_PROFILES];
    this.links = [...SEED_LINKS];
    this.games = [...SEED_GAMES];
    this.sessions = [...SEED_SESSIONS];
    this.events = [];
    this.memories = [...SEED_MEMORIES];
    this.reminders = [...SEED_REMINDERS];
    this.caregiverNotes = [...SEED_CAREGIVER_NOTES];
    this.personalization = [...SEED_PERSONALIZATION];
    this.culturalContent = [...SEED_CULTURAL_CONTENT];
    this.consents = [...SEED_CONSENTS];

    this.registeredPatients = [...SEED_REGISTERED_PATIENTS];
    this.assessments = [...SEED_ASSESSMENTS];
    this.assessmentAnswers = [];
    this.storedRecommendations = [...SEED_STORED_RECOMMENDATIONS];
    this.personalMemories = [...SEED_PERSONAL_MEMORIES];
    this.memoryHistory = [...SEED_MEMORY_HISTORY];
    this.memoryInteractions = [...SEED_MEMORY_INTERACTIONS];

    this.registeredCaregivers = [...SEED_REGISTERED_CAREGIVERS];
    this.caregiverAssignments = [...SEED_CAREGIVER_ASSIGNMENTS];

    this.scheduledReminders = [...SEED_SCHEDULED_REMINDERS];
    this.reminderCompletions = [...SEED_REMINDER_COMPLETIONS];
    this.reminderHistory = [...SEED_REMINDER_HISTORY];
    this.notifications = [...SEED_NOTIFICATIONS];
    this.memoryAttempts = [...SEED_MEMORY_ATTEMPTS];
    this.exerciseSessions = [...SEED_EXERCISE_SESSIONS];
    this.exercisePlans = [...SEED_EXERCISE_PLANS];

    this.persistState();
  }

  private persistState() {
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        const payload = {
          profiles: this.profiles,
          patientProfiles: this.patientProfiles,
          caregiverProfiles: this.caregiverProfiles,
          links: this.links,
          games: this.games,
          sessions: this.sessions,
          events: this.events,
          memories: this.memories,
          reminders: this.reminders,
          caregiverNotes: this.caregiverNotes,
          personalization: this.personalization,
          culturalContent: this.culturalContent,
          consents: this.consents,

          registeredPatients: this.registeredPatients,
          assessments: this.assessments,
          assessmentAnswers: this.assessmentAnswers,
          storedRecommendations: this.storedRecommendations,
          personalMemories: this.personalMemories,
          memoryHistory: this.memoryHistory,
          memoryInteractions: this.memoryInteractions,

          registeredCaregivers: this.registeredCaregivers,
          caregiverAssignments: this.caregiverAssignments,

          scheduledReminders: this.scheduledReminders,
          reminderCompletions: this.reminderCompletions,
          reminderHistory: this.reminderHistory,
          notifications: this.notifications,
          memoryAttempts: this.memoryAttempts,
          exerciseSessions: this.exerciseSessions,
          exercisePlans: this.exercisePlans,
        };
        localStorage.setItem('smritiner_repo_state_v2', JSON.stringify(payload));
      }
    } catch (e) {
      console.warn('Storage quota or error persisting state:', e);
    }
  }

  // --- Connectivity and Offline Sync ---
  public getNetworkStatus(): { isOnline: boolean; pendingSyncCount: number } {
    return {
      isOnline: this.isOnline,
      pendingSyncCount: this.pendingSyncCount,
    };
  }

  public async syncQueuedData(): Promise<{ syncedCount: number }> {
    try {
      const pending = await localDb.getPendingSyncQueue();
      let count = 0;
      for (const item of pending) {
        // Idempotent sync processing
        if (item.table_name === 'game_sessions') {
          const exists = this.sessions.some(s => s.id === item.payload.id);
          if (!exists) {
            this.sessions.unshift({ ...item.payload, sync_status: 'synced' });
          }
        }
        await localDb.markSynced(item.id);
        count++;
      }
      this.pendingSyncCount = 0;
      this.persistState();
      return { syncedCount: count };
    } catch (e) {
      console.warn('Sync error:', e);
      return { syncedCount: 0 };
    }
  }

  // --- Profiles & Authentication ---
  public async getProfile(userId: string): Promise<Profile | null> {
    return this.profiles.find(p => p.id === userId) || null;
  }

  public async getProfilesByRole(role: 'patient' | 'caregiver'): Promise<Profile[]> {
    return this.profiles.filter(p => p.role === role);
  }

  public async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
    const idx = this.profiles.findIndex(p => p.id === userId);
    if (idx === -1) throw new Error('Profile not found');
    this.profiles[idx] = {
      ...this.profiles[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.persistState();
    return this.profiles[idx];
  }

  // --- Patient Profiles ---
  public async getPatientProfile(userId: string): Promise<PatientProfile | null> {
    return this.patientProfiles.find(p => p.user_id === userId) || null;
  }

  public async updatePatientProfile(userId: string, updates: Partial<PatientProfile>): Promise<PatientProfile> {
    const idx = this.patientProfiles.findIndex(p => p.user_id === userId);
    if (idx === -1) {
      const newProfile: PatientProfile = {
        id: 'pat-prof-' + Date.now(),
        user_id: userId,
        preferred_name: updates.preferred_name || 'Elder Friend',
        date_of_birth: updates.date_of_birth,
        cultural_preferences: updates.cultural_preferences || {
          state: 'Assam',
          music: true,
          festivals: ['Bihu'],
          interests: ['Folk Music'],
        },
        accessibility_preferences: updates.accessibility_preferences || {
          textSize: 'large',
          highContrast: false,
          reducedMotion: false,
          audioGuidance: true,
          speechRate: 0.9,
        },
        onboarding_completed: updates.onboarding_completed ?? true,
        consent_settings: updates.consent_settings || {
          shareAnalyticsWithCaregiver: true,
          enableAdaptiveDifficulty: true,
          allowGentleReminders: true,
          visionExperimentOptIn: false,
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.patientProfiles.push(newProfile);
      this.persistState();
      return newProfile;
    }

    this.patientProfiles[idx] = {
      ...this.patientProfiles[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.persistState();
    return this.patientProfiles[idx];
  }

  // --- Caregiver and Patient Link Management ---
  public async getCaregiverLinkedPatients(caregiverUserId: string): Promise<{
    patient: Profile;
    patientProfile: PatientProfile | null;
    link: CaregiverPatientLink;
    lastActive: string | null;
    totalSessions: number;
    completionRateAvg: number;
  }[]> {
    const activeLinks = this.links.filter(
      l => l.caregiver_user_id === caregiverUserId && l.status === 'active'
    );

    const result = [];
    for (const link of activeLinks) {
      const patient = this.profiles.find(p => p.id === link.patient_user_id);
      if (!patient) continue;

      const pProfile = this.patientProfiles.find(pp => pp.user_id === patient.id) || null;
      const patientSessions = this.sessions.filter(s => s.patient_user_id === patient.id);
      
      const lastSession = patientSessions[0];
      const completed = patientSessions.filter(s => s.status === 'completed');
      const avgComp = completed.length > 0
        ? Math.round(completed.reduce((a, b) => a + b.completion_rate, 0) / completed.length)
        : 0;

      result.push({
        patient,
        patientProfile: pProfile,
        link,
        lastActive: lastSession ? lastSession.started_at : null,
        totalSessions: patientSessions.length,
        completionRateAvg: avgComp,
      });
    }

    return result;
  }

  public async linkPatient(caregiverUserId: string, patientUserId: string, relationship: string): Promise<CaregiverPatientLink> {
    const existing = this.links.find(
      l => l.caregiver_user_id === caregiverUserId && l.patient_user_id === patientUserId
    );
    if (existing) {
      existing.status = 'active';
      existing.relationship = relationship;
      this.persistState();
      return existing;
    }

    const newLink: CaregiverPatientLink = {
      id: 'link-' + Date.now(),
      caregiver_user_id: caregiverUserId,
      patient_user_id: patientUserId,
      relationship,
      permissions: {
        canViewAnalytics: true,
        canManageMemories: true,
        canEditReminders: true,
        canAdjustSettings: true,
      },
      status: 'active',
      created_at: new Date().toISOString(),
    };
    this.links.push(newLink);
    this.persistState();
    return newLink;
  }

  public async revokeLink(linkId: string): Promise<void> {
    const link = this.links.find(l => l.id === linkId);
    if (link) {
      link.status = 'revoked';
      link.revoked_at = new Date().toISOString();
      this.persistState();
    }
  }

  // --- Game Definitions & Sessions ---
  public async getGameDefinitions(): Promise<GameDefinition[]> {
    return this.games.filter(g => g.active);
  }

  public async getPatientSessions(patientUserId: string): Promise<GameSession[]> {
    return this.sessions
      .filter(s => s.patient_user_id === patientUserId)
      .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
  }

  public async recordSession(session: GameSession): Promise<GameSession> {
    const isOnline = navigator.onLine;
    const sessionToSave: GameSession = {
      ...session,
      sync_status: isOnline ? 'synced' : 'pending_upload',
    };

    this.sessions.unshift(sessionToSave);
    this.persistState();

    // Persist to local IndexedDB and queue if offline
    await localDb.put('game_sessions', sessionToSave);
    if (!isOnline) {
      this.pendingSyncCount++;
      await localDb.queueEvent('game_sessions', 'INSERT', sessionToSave, 'sess-key-' + session.id);
    }

    return sessionToSave;
  }

  public async recordGameEvent(event: GameEvent): Promise<void> {
    this.events.push(event);
    await localDb.put('game_events', event);
  }

  // --- Memory Items ---
  public async getPatientMemories(patientUserId: string): Promise<MemoryItem[]> {
    return this.memories.filter(m => m.patient_user_id === patientUserId && m.consent_status === 'approved');
  }

  public async createMemoryItem(item: Omit<MemoryItem, 'id' | 'created_at' | 'updated_at'>): Promise<MemoryItem> {
    const newItem: MemoryItem = {
      ...item,
      id: 'mem-' + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.memories.push(newItem);
    this.persistState();
    return newItem;
  }

  public async deleteMemoryItem(id: string): Promise<void> {
    this.memories = this.memories.filter(m => m.id !== id);
    this.persistState();
  }

  // --- Reminders & Routines ---
  public async getPatientReminders(patientUserId: string): Promise<Reminder[]> {
    return this.reminders.filter(r => r.patient_user_id === patientUserId);
  }

  public async createReminder(reminder: Omit<Reminder, 'id' | 'created_at'>): Promise<Reminder> {
    const newRem: Reminder = {
      ...reminder,
      id: 'rem-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    this.reminders.push(newRem);
    this.persistState();
    return newRem;
  }

  public async updateReminderStatus(id: string, status: Reminder['status']): Promise<void> {
    const rem = this.reminders.find(r => r.id === id);
    if (rem) {
      rem.status = status;
      this.persistState();
    }
  }

  // --- Caregiver Observation Notes ---
  public async getCaregiverNotes(patientUserId: string): Promise<CaregiverNote[]> {
    return this.caregiverNotes
      .filter(n => n.patient_user_id === patientUserId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public async addCaregiverNote(patientUserId: string, caregiverUserId: string, note: string): Promise<CaregiverNote> {
    const newNote: CaregiverNote = {
      id: 'note-' + Date.now(),
      patient_user_id: patientUserId,
      caregiver_user_id: caregiverUserId,
      note,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.caregiverNotes.unshift(newNote);
    this.persistState();
    return newNote;
  }

  // --- Personalization Settings ---
  public async getPersonalization(patientUserId: string): Promise<PersonalizationSettings> {
    const found = this.personalization.find(p => p.patient_user_id === patientUserId);
    if (found) return found;

    const defaultPers: PersonalizationSettings = {
      id: 'pers-' + Date.now(),
      patient_user_id: patientUserId,
      preferred_games: ['picture-matching', 'cultural-quiz'],
      difficulty_preferences: {
        'picture-matching': 1,
        'sequence-recall': 1,
        'object-recognition': 1,
        'cultural-quiz': 1,
      },
      session_duration_preference: 'medium',
      audio_enabled: true,
      last_adaptation_reason: 'Warm starting difficulty set for patient comfort.',
      updated_at: new Date().toISOString(),
    };
    this.personalization.push(defaultPers);
    this.persistState();
    return defaultPers;
  }

  public async updatePersonalization(patientUserId: string, updates: Partial<PersonalizationSettings>): Promise<PersonalizationSettings> {
    const idx = this.personalization.findIndex(p => p.patient_user_id === patientUserId);
    if (idx === -1) {
      return this.getPersonalization(patientUserId);
    }
    this.personalization[idx] = {
      ...this.personalization[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.persistState();
    return this.personalization[idx];
  }

  // --- Cultural Content Library ---
  public async getCulturalContent(region?: string, category?: string): Promise<CulturalContent[]> {
    return this.culturalContent.filter(c => {
      if (region && c.region !== region && region !== 'All') return false;
      if (category && c.category !== category && category !== 'All') return false;
      return true;
    });
  }

  // --- Consent & DPDP Act 2023 ---
  public async getConsentRecords(userId: string): Promise<ConsentRecord[]> {
    return this.consents.filter(c => c.subject_user_id === userId);
  }

  public async recordConsent(userId: string, consentType: string, status: 'granted' | 'withdrawn'): Promise<void> {
    const existing = this.consents.find(c => c.subject_user_id === userId && c.consent_type === consentType);
    if (existing) {
      existing.consent_status = status;
      if (status === 'withdrawn') existing.revoked_at = new Date().toISOString();
      else existing.revoked_at = undefined;
    } else {
      this.consents.push({
        id: 'cons-' + Date.now(),
        subject_user_id: userId,
        consent_type: consentType,
        consent_status: status,
        recorded_at: new Date().toISOString(),
        policy_version: 'DPDPA-2023-v1.0',
      });
    }
    this.persistState();
  }

  // --- Aggregated Analytics Calculation Engine ---
  public async getPatientAnalyticsSummary(patientUserId: string, daysPeriod: number = 14): Promise<PatientAnalyticsSummary> {
    const patientSessions = await this.getPatientSessions(patientUserId);
    const pProfile = await this.getPatientProfile(patientUserId);
    const patientName = pProfile?.preferred_name || 'Patient';

    const completed = patientSessions.filter(s => s.status === 'completed');

    // Total minutes engaged (sum duration in ms / 60000)
    let totalMinutes = 0;
    completed.forEach(s => {
      if (s.started_at && s.ended_at) {
        const diff = (new Date(s.ended_at).getTime() - new Date(s.started_at).getTime()) / 60000;
        totalMinutes += Math.max(1, Math.round(diff));
      } else {
        totalMinutes += 4; // fallback estimate
      }
    });

    const overallAccuracy = completed.length > 0
      ? Math.round(completed.reduce((a, b) => a + b.completion_rate, 0) / completed.length)
      : 0;

    // Category breakdown calculation
    const catMap: Record<string, { label: string; count: number; totalAcc: number; hints: number; respTime: number }> = {
      'picture-matching': { label: 'Picture Matching', count: 0, totalAcc: 0, hints: 0, respTime: 0 },
      'sequence-recall': { label: 'Sequence Recall', count: 0, totalAcc: 0, hints: 0, respTime: 0 },
      'object-recognition': { label: 'Everyday Objects', count: 0, totalAcc: 0, hints: 0, respTime: 0 },
      'cultural-quiz': { label: 'Cultural Reminiscence', count: 0, totalAcc: 0, hints: 0, respTime: 0 },
    };

    completed.forEach(s => {
      const entry = catMap[s.game_id];
      if (entry) {
        entry.count++;
        entry.totalAcc += s.completion_rate;
        entry.hints += s.hints_used;
        entry.respTime += s.average_response_time_ms || 3000;
      }
    });

    const categoryBreakdown: CategoryPerformance[] = Object.entries(catMap).map(([catId, data]) => ({
      category: catId,
      categoryLabel: data.label,
      sessionsCount: data.count,
      totalAttempts: data.count * 5,
      correctCount: data.count > 0 ? Math.round((data.totalAcc / 100) * (data.count * 5)) : 0,
      accuracyRate: data.count > 0 ? Math.round(data.totalAcc / data.count) : 0,
      averageResponseTimeMs: data.count > 0 ? Math.round(data.respTime / data.count) : 0,
      averageHintsUsed: data.count > 0 ? parseFloat((data.hints / data.count).toFixed(1)) : 0,
    }));

    // Daily trend points over the evaluated period
    const dailyMap: Record<string, { sessions: number; totalAcc: number; hints: number; respTime: number }> = {};
    completed.forEach(s => {
      const d = s.started_at.split('T')[0];
      if (!dailyMap[d]) {
        dailyMap[d] = { sessions: 0, totalAcc: 0, hints: 0, respTime: 0 };
      }
      dailyMap[d].sessions++;
      dailyMap[d].totalAcc += s.completion_rate;
      dailyMap[d].hints += s.hints_used;
      dailyMap[d].respTime += s.average_response_time_ms || 3000;
    });

    const dailyTrends: DailyTrendPoint[] = Object.entries(dailyMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, data]) => ({
        date: date.substring(5), // 'MM-DD'
        sessions: data.sessions,
        accuracy: Math.round(data.totalAcc / data.sessions),
        avgResponseTimeMs: Math.round(data.respTime / data.sessions),
        hintsUsed: data.hints,
      }));

    // Evidence-linked clinical summary
    const clinicalSummary = AnalyticsSummarizer.generateSummary(patientName, patientSessions, daysPeriod);

    return {
      patientId: patientUserId,
      totalSessions: patientSessions.length,
      totalMinutesEngaged: totalMinutes,
      overallAccuracyRate: overallAccuracy,
      categoryBreakdown,
      dailyTrends,
      lastActiveDate: patientSessions[0]?.started_at || 'Never',
      recentDifficultyChanges: [
        {
          gameId: 'picture-matching',
          gameName: 'Picture Matching',
          fromLevel: 1,
          toLevel: 2,
          reason: 'Consistently achieved 90%+ match accuracy on regional flora and crafts.',
          timestamp: '2026-10-17T10:06:30Z',
        },
      ],
      generatedClinicalSummary: clinicalSummary,
    };
  }

  // =========================================================================
  // NEW FEATURE 1: PATIENT REGISTRATION, AUTHENTICATION & INITIAL ASSESSMENT
  // =========================================================================

  public async getRegisteredPatients(): Promise<RegisteredPatient[]> {
    return [...this.registeredPatients];
  }

  public async getRegisteredPatient(patientId: string): Promise<RegisteredPatient | null> {
    return this.registeredPatients.find(p => p.patient_id === patientId) || null;
  }

  public async getRegisteredPatientByUserId(userId: string): Promise<RegisteredPatient | null> {
    return this.registeredPatients.find(p => p.user_id === userId) || null;
  }

  public async getRegisteredPatientByUsernameOrEmail(identifier: string): Promise<RegisteredPatient | null> {
    const clean = identifier.trim().toLowerCase();
    return this.registeredPatients.find(p => 
      p.username.toLowerCase() === clean || p.email.toLowerCase() === clean
    ) || null;
  }

  public async registerPatient(data: {
    full_name: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
    email: string;
    phone: string;
    username: string;
    password_plain: string;
    emergency_contact: string;
    preferred_language?: string;
  }): Promise<{ success: boolean; patient?: RegisteredPatient; error?: string }> {
    // 1. Validation
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanUsername = data.username.trim().toLowerCase();

    if (!data.full_name.trim()) return { success: false, error: 'Full name is required.' };
    if (!data.age || data.age < 40 || data.age > 120) return { success: false, error: 'Please enter a valid age (40-120).' };
    if (!cleanEmail || !cleanEmail.includes('@')) return { success: false, error: 'Please enter a valid email address.' };
    if (!cleanUsername || cleanUsername.length < 3) return { success: false, error: 'Username must be at least 3 characters.' };
    if (!data.password_plain || data.password_plain.length < 4) return { success: false, error: 'Password must be at least 4 characters.' };
    if (!data.emergency_contact.trim()) return { success: false, error: 'Emergency contact information is required.' };

    // 2. Duplicate prevention
    const existing = this.registeredPatients.find(
      p => p.email.toLowerCase() === cleanEmail || p.username.toLowerCase() === cleanUsername
    );
    if (existing) {
      if (existing.email.toLowerCase() === cleanEmail) {
        return { success: false, error: 'An account with this email address already exists. Please sign in.' };
      }
      return { success: false, error: 'This username is already taken. Please choose another username.' };
    }

    // 3. Generate Unique Patient ID & Secure Hash
    const patient_id = generatePatientId();
    const user_id = `user-pat-${Date.now()}`;
    const password_hash = await hashPassword(data.password_plain);
    const nowIso = new Date().toISOString();

    const newPatient: RegisteredPatient = {
      patient_id,
      user_id,
      full_name: data.full_name.trim(),
      age: Number(data.age),
      gender: data.gender,
      email: cleanEmail,
      phone: data.phone.trim(),
      username: cleanUsername,
      password_hash,
      emergency_contact: data.emergency_contact.trim(),
      created_at: nowIso,
      initial_assessment_completed: false,
    };

    // 4. Create base Profile & PatientProfile for seamless system compatibility
    const baseProfile: Profile = {
      id: user_id,
      role: 'patient',
      display_name: newPatient.full_name,
      preferred_language: data.preferred_language || 'as',
      created_at: nowIso,
      updated_at: nowIso,
    };

    const patientProf: PatientProfile = {
      id: `pat-prof-${Date.now()}`,
      user_id,
      preferred_name: newPatient.full_name,
      cultural_preferences: {
        state: 'Assam',
        music: true,
        festivals: ['Bihu'],
        interests: ['Folk Music', 'Tea Traditions'],
      },
      accessibility_preferences: {
        textSize: 'large',
        highContrast: false,
        reducedMotion: false,
        audioGuidance: true,
        speechRate: 0.9,
      },
      onboarding_completed: false,
      consent_settings: {
        shareAnalyticsWithCaregiver: true,
        enableAdaptiveDifficulty: true,
        allowGentleReminders: true,
        visionExperimentOptIn: false,
      },
      created_at: nowIso,
      updated_at: nowIso,
    };

    this.registeredPatients.unshift(newPatient);
    this.profiles.push(baseProfile);
    this.patientProfiles.push(patientProf);

    this.persistState();

    return { success: true, patient: newPatient };
  }

  public async authenticatePatient(
    identifier: string,
    passwordPlain: string
  ): Promise<{ success: boolean; patient?: RegisteredPatient; error?: string }> {
    const patient = await this.getRegisteredPatientByUsernameOrEmail(identifier);
    if (!patient) {
      return { success: false, error: 'No patient profile found with that username or email.' };
    }

    const isValid = await verifyPassword(passwordPlain, patient.password_hash);
    if (!isValid) {
      return { success: false, error: 'Incorrect password. Please verify and try again.' };
    }

    return { success: true, patient };
  }

  // --- Assessments & Scoring ---
  public async saveAssessment(
    record: AssessmentRecord,
    answers: AssessmentAnswerRecord[]
  ): Promise<{ record: AssessmentRecord; recommendations: StoredGameRecommendation[] }> {
    // 1. Store attempt permanently (never overwrite previous)
    this.assessments.unshift(record);
    this.assessmentAnswers.push(...answers);

    // 2. Mark initial assessment as completed for the patient
    const patIdx = this.registeredPatients.findIndex(p => p.patient_id === record.patient_id);
    if (patIdx !== -1) {
      this.registeredPatients[patIdx].initial_assessment_completed = true;
      // Also update patient profile onboarding status
      const userId = this.registeredPatients[patIdx].user_id;
      const pProfIdx = this.patientProfiles.findIndex(p => p.user_id === userId);
      if (pProfIdx !== -1) {
        this.patientProfiles[pProfIdx].onboarding_completed = true;
      }
    }

    // 3. Generate and store deterministic game recommendations
    const recommendations = AssessmentEngine.generateRecommendations(record.patient_id, record);
    this.storedRecommendations = [
      ...recommendations,
      ...this.storedRecommendations.filter(r => r.patient_id !== record.patient_id),
    ];

    this.persistState();
    return { record, recommendations };
  }

  public async getPatientAssessments(patientId: string): Promise<AssessmentRecord[]> {
    return this.assessments
      .filter(a => a.patient_id === patientId)
      .sort((a, b) => new Date(b.assessment_date).getTime() - new Date(a.assessment_date).getTime());
  }

  public async getLatestAssessment(patientId: string): Promise<AssessmentRecord | null> {
    const list = await this.getPatientAssessments(patientId);
    return list[0] || null;
  }

  public async getPatientRecommendations(patientId: string): Promise<StoredGameRecommendation[]> {
    const recs = this.storedRecommendations.filter(r => r.patient_id === patientId);
    if (recs.length > 0) return recs;

    // If none explicitly stored yet, check if there's an assessment to generate from
    const latest = await this.getLatestAssessment(patientId);
    if (latest) {
      const generated = AssessmentEngine.generateRecommendations(patientId, latest);
      this.storedRecommendations.push(...generated);
      this.persistState();
      return generated;
    }

    // Default gentle baseline recommendations
    return [
      {
        recommendation_id: `rec-def-${Date.now()}-1`,
        patient_id: patientId,
        game_id: 'picture-matching',
        game_name: 'Picture Matching Game (ম্যাচিং ছবি)',
        category: 'Visual Memory',
        difficulty_level: 'Beginner',
        recommendation_reason: 'Gentle card pairing to stimulate working visual recall.',
        recommended_date: new Date().toISOString(),
      },
      {
        recommendation_id: `rec-def-${Date.now()}-2`,
        patient_id: patientId,
        game_id: 'object-recognition',
        game_name: 'Everyday Objects (দৈনন্দিন বস্তু)',
        category: 'Recognition',
        difficulty_level: 'Beginner',
        recommendation_reason: 'Identifying comforting regional tea cups and traditional tools.',
        recommended_date: new Date().toISOString(),
      },
    ];
  }

  // =========================================================================
  // NEW FEATURE 2: MY MEMORIES & PROGRESSIVE HINT ASSISTANCE
  // =========================================================================

  public async getPersonalMemories(patientId: string): Promise<PersonalMemory[]> {
    const list = this.personalMemories.filter(m => m.patient_id === patientId);
    if (list.length > 0) return list;

    // Check if patient has legacy memories we can adapt
    const legacy = this.memories.filter(m => m.patient_user_id === patientId || m.patient_user_id === 'user-patient-01');
    if (legacy.length > 0 && patientId === 'PID-2026-001') {
      return [...SEED_PERSONAL_MEMORIES];
    }

    return [];
  }

  public async createPersonalMemory(data: {
    patient_id: string;
    image_path: string;
    person_name: string;
    relationship: string;
    personal_story: string;
    hint_1: string;
    hint_2: string;
    hint_3: string;
    additional_hints?: string[];
  }): Promise<PersonalMemory> {
    const memory_id = `pmem-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const newMemory: PersonalMemory = {
      memory_id,
      patient_id: data.patient_id,
      image_path: data.image_path || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
      person_name: data.person_name.trim(),
      relationship: data.relationship.trim(),
      personal_story: data.personal_story.trim(),
      hint_1: data.hint_1.trim() || 'This person is someone very special in your family.',
      hint_2: data.hint_2.trim() || `They love spending time with you: ${data.personal_story.slice(0, 50)}...`,
      hint_3: data.hint_3.trim() || `This is your ${data.relationship}, ${data.person_name}.`,
      additional_hints: data.additional_hints || [],
      created_at: nowIso,
      updated_at: nowIso,
    };

    this.personalMemories.unshift(newMemory);

    // Also mirror into legacy memories so older views display it too
    const patientUser = this.registeredPatients.find(p => p.patient_id === data.patient_id);
    const userId = patientUser ? patientUser.user_id : 'user-patient-01';

    this.memories.unshift({
      id: memory_id,
      patient_user_id: userId,
      created_by_user_id: 'user-caregiver-01',
      item_type: 'person',
      title: newMemory.person_name,
      description: newMemory.personal_story,
      relationship: newMemory.relationship,
      storage_path: newMemory.image_path,
      language: 'as',
      consent_status: 'approved',
      created_at: nowIso,
      updated_at: nowIso,
    });

    this.persistState();
    return newMemory;
  }

  public async updatePersonalMemory(
    memoryId: string,
    updates: Partial<PersonalMemory>
  ): Promise<PersonalMemory> {
    const idx = this.personalMemories.findIndex(m => m.memory_id === memoryId);
    if (idx === -1) throw new Error('Personal memory record not found');

    this.personalMemories[idx] = {
      ...this.personalMemories[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // Mirror updates to legacy memory
    const legIdx = this.memories.findIndex(m => m.id === memoryId);
    if (legIdx !== -1) {
      if (updates.person_name) this.memories[legIdx].title = updates.person_name;
      if (updates.relationship) this.memories[legIdx].relationship = updates.relationship;
      if (updates.personal_story) this.memories[legIdx].description = updates.personal_story;
      if (updates.image_path) this.memories[legIdx].storage_path = updates.image_path;
    }

    this.persistState();
    return this.personalMemories[idx];
  }

  public async deletePersonalMemory(memoryId: string): Promise<void> {
    this.personalMemories = this.personalMemories.filter(m => m.memory_id !== memoryId);
    this.memories = this.memories.filter(m => m.id !== memoryId);
    this.persistState();
  }

  public async recordMemoryView(patientId: string, memoryId: string): Promise<void> {
    this.memoryHistory.unshift({
      history_id: `mhist-${Date.now()}`,
      patient_id: patientId,
      memory_id: memoryId,
      viewed_at: new Date().toISOString(),
    });
    this.persistState();
  }

  public async getMemoryHistory(patientId: string): Promise<MemoryHistoryRecord[]> {
    return this.memoryHistory.filter(h => h.patient_id === patientId);
  }

  // --- AI Interactive Memory Telemetry & Question Handling ---

  public async logMemoryInteraction(params: {
    patient_id: string;
    memory_id: string;
    question_stage: number;
    patient_answer?: string;
    hints_viewed: number;
    answer_revealed: boolean;
    person_name?: string;
    relationship?: string;
  }): Promise<MemoryInteractionRecord> {
    const memory = this.personalMemories.find(m => m.memory_id === params.memory_id);
    const newRecord: MemoryInteractionRecord = {
      interaction_id: `mint-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      patient_id: params.patient_id,
      memory_id: params.memory_id,
      question_stage: params.question_stage,
      patient_answer: params.patient_answer || '',
      hints_viewed: params.hints_viewed,
      answer_revealed: params.answer_revealed,
      interaction_date: new Date().toISOString(),
      person_name: params.person_name || memory?.person_name,
      relationship: params.relationship || memory?.relationship,
    };

    this.memoryInteractions.unshift(newRecord);
    this.persistState();
    return newRecord;
  }

  public async getMemoryInteractions(patientId: string, memoryId?: string): Promise<MemoryInteractionRecord[]> {
    return this.memoryInteractions.filter(i => {
      if (i.patient_id !== patientId) return false;
      if (memoryId && i.memory_id !== memoryId) return false;
      return true;
    });
  }

  public generateAIMemoryQuestions(memory: PersonalMemory) {
    return {
      memory_id: memory.memory_id,
      image_path: memory.image_path,
      stage_1: {
        title: 'Stage 1: Initial Question',
        question: 'Do you recognize this person?',
        options: ['Yes, I remember', 'I am not sure', 'Show me a hint', 'I don’t remember'],
        followup_question: 'Who do you think this person is?',
        input_placeholder: 'Type person’s name or relationship (e.g. Priya or Daughter)...',
      },
      stage_2: {
        title: 'Stage 2: First Caregiver Hint',
        caregiver_hint_label: 'Caregiver Hint 1',
        caregiver_hint_exact: memory.hint_1,
        question: 'Do you remember who this might be?',
        options: ['I remember', 'I am not sure', 'Show next hint', 'Show the answer'],
      },
      stage_3: {
        title: 'Stage 3: Second Caregiver Hint',
        caregiver_hint_label: 'Caregiver Hint 2',
        caregiver_hint_exact: memory.hint_2,
        question: 'Can you remember which family member this person is?',
        options: ['I remember', 'I am not sure', 'Show next hint', 'Show the answer'],
      },
      stage_4: {
        title: 'Stage 4: Third Caregiver Hint',
        caregiver_hint_label: 'Caregiver Hint 3',
        caregiver_hint_exact: memory.hint_3,
        question: 'Do you remember their name?',
        options: ['I remember', 'I am not sure', 'Show the answer'],
      },
      stage_5: {
        title: 'Stage 5: Reveal the Answer',
        revealed_title: `This is ${memory.person_name}, your ${memory.relationship}.`,
        person_name: memory.person_name,
        relationship: memory.relationship,
        hint_1: memory.hint_1,
        hint_2: memory.hint_2,
        hint_3: memory.hint_3,
        personal_story: memory.personal_story,
        supportive_message: "That’s okay if you couldn’t remember. Let’s enjoy this lovely memory together.",
      },
    };
  }

  public verifyPatientMemoryAnswer(
    userInput: string,
    memory: PersonalMemory
  ): { is_correct: boolean; matched_field?: 'name' | 'relationship'; message: string } {
    if (!userInput || !userInput.trim()) {
      return {
        is_correct: false,
        message: 'Please take your time. You can choose a hint whenever you are ready.',
      };
    }

    const cleanInput = userInput.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const cleanName = memory.person_name.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const cleanRel = memory.relationship.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();

    // Check direct equality or substring inclusion
    if (cleanInput === cleanName || cleanInput.includes(cleanName) || cleanName.includes(cleanInput)) {
      return {
        is_correct: true,
        matched_field: 'name',
        message: `Wonderful! That’s right! You remembered ${memory.person_name}!`,
      };
    }

    if (cleanInput === cleanRel || cleanInput.includes(cleanRel) || cleanRel.includes(cleanInput)) {
      return {
        is_correct: true,
        matched_field: 'relationship',
        message: `Wonderful! That’s right! This is your ${memory.relationship}!`,
      };
    }

    // Check individual significant words (length >= 3)
    const nameWords = cleanName.split(/\s+/).filter(w => w.length >= 3);
    const relWords = cleanRel.split(/\s+/).filter(w => w.length >= 3);

    for (const w of nameWords) {
      if (cleanInput.includes(w)) {
        return {
          is_correct: true,
          matched_field: 'name',
          message: `Wonderful! That’s right! You remembered ${memory.person_name}!`,
        };
      }
    }

    for (const w of relWords) {
      if (cleanInput.includes(w)) {
        return {
          is_correct: true,
          matched_field: 'relationship',
          message: `Wonderful! That’s right! This is your ${memory.relationship}!`,
        };
      }
    }

    // Incorrect response: gentle and encouraging
    return {
      is_correct: false,
      message: 'That’s okay! Would you like another hint?',
    };
  }

  // =========================================================================
  // NEW MODULE: CAREGIVER REGISTRATION, AUTH & ASSIGNED PATIENTS
  // =========================================================================

  public async getRegisteredCaregivers(): Promise<RegisteredCaregiver[]> {
    return [...this.registeredCaregivers];
  }

  public async getCaregiver(caregiverId: string): Promise<RegisteredCaregiver | null> {
    return this.registeredCaregivers.find(c => c.caregiver_id === caregiverId) || null;
  }

  public async getCaregiverByUsernameOrEmail(identifier: string): Promise<RegisteredCaregiver | null> {
    const clean = identifier.trim().toLowerCase();
    return this.registeredCaregivers.find(c =>
      c.username.toLowerCase() === clean || c.email.toLowerCase() === clean
    ) || null;
  }

  public async registerCaregiver(data: {
    caregiver_name: string;
    username: string;
    email: string;
    password_plain: string;
  }): Promise<{ success: boolean; caregiver?: RegisteredCaregiver; error?: string }> {
    const cleanUsername = data.username.trim().toLowerCase();
    const cleanEmail = data.email.trim().toLowerCase();

    if (!data.caregiver_name.trim()) return { success: false, error: 'Caregiver full name is required.' };
    if (!cleanUsername || cleanUsername.length < 3) return { success: false, error: 'Username must be at least 3 characters.' };
    if (!cleanEmail || !cleanEmail.includes('@')) return { success: false, error: 'Valid email address is required.' };
    if (!data.password_plain || data.password_plain.length < 4) return { success: false, error: 'Password must be at least 4 characters.' };

    const duplicate = this.registeredCaregivers.find(
      c => c.username.toLowerCase() === cleanUsername || c.email.toLowerCase() === cleanEmail
    );
    if (duplicate) {
      if (duplicate.email.toLowerCase() === cleanEmail) {
        return { success: false, error: 'A caregiver account with this email already exists.' };
      }
      return { success: false, error: 'This username is already taken. Please choose another username.' };
    }

    const caregiver_id = generateCaregiverId();
    const password_hash = await hashPassword(data.password_plain);
    const nowIso = new Date().toISOString();

    const newCaregiver: RegisteredCaregiver = {
      caregiver_id,
      caregiver_name: data.caregiver_name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      password_hash,
      created_at: nowIso,
    };

    // Also add to base profiles for general compatibility
    const baseProfile: Profile = {
      id: caregiver_id,
      role: 'caregiver',
      display_name: newCaregiver.caregiver_name,
      preferred_language: 'en',
      created_at: nowIso,
      updated_at: nowIso,
    };

    this.registeredCaregivers.unshift(newCaregiver);
    this.profiles.push(baseProfile);

    // Automatically assign all registered patients to the newly registered caregiver so they can monitor them
    this.registeredPatients.forEach(p => {
      this.caregiverAssignments.push({
        id: `cpa-${Date.now()}-${p.patient_id}`,
        caregiver_id,
        patient_id: p.patient_id,
        assigned_at: nowIso,
      });
    });

    this.persistState();
    return { success: true, caregiver: newCaregiver };
  }

  public async authenticateCaregiver(
    identifier: string,
    passwordPlain: string
  ): Promise<{ success: boolean; caregiver?: RegisteredCaregiver; error?: string }> {
    const caregiver = await this.getCaregiverByUsernameOrEmail(identifier);
    if (!caregiver) {
      return { success: false, error: 'Caregiver account not found.' };
    }

    const isValid = await verifyPassword(passwordPlain, caregiver.password_hash);
    if (!isValid) {
      return { success: false, error: 'Incorrect caregiver password.' };
    }

    return { success: true, caregiver };
  }

  public async authenticateCaregiverWithPatient(
    caregiverUsername: string,
    patientUsername: string,
    passwordPlain: string
  ): Promise<{ success: boolean; caregiver?: RegisteredCaregiver; patient?: RegisteredPatient; error?: string }> {
    const cleanCaregiver = caregiverUsername.trim().toLowerCase();
    const cleanPatient = patientUsername.trim().toLowerCase();

    if (!cleanCaregiver) {
      return { success: false, error: 'Please enter Caregiver Username.' };
    }
    if (!cleanPatient) {
      return { success: false, error: 'Please enter Patient Username.' };
    }
    if (!passwordPlain) {
      return { success: false, error: 'Please enter Password.' };
    }

    const caregiver = await this.getCaregiverByUsernameOrEmail(cleanCaregiver);
    if (!caregiver) {
      return { success: false, error: 'Caregiver account not found.' };
    }

    const isValid = await verifyPassword(passwordPlain, caregiver.password_hash);
    if (!isValid) {
      return { success: false, error: 'Incorrect caregiver password.' };
    }

    // Check authorization / match patient username
    const patient = this.registeredPatients.find(
      p => p.username.toLowerCase() === cleanPatient || p.patient_id.toLowerCase() === cleanPatient || p.email.toLowerCase() === cleanPatient
    );

    if (!patient) {
      return {
        success: false,
        error: `Patient username "${patientUsername}" not found. Please verify the patient's registered username (e.g. bhaben).`,
      };
    }

    // Link caregiver to patient assignment if not already linked
    await this.assignPatientToCaregiver(caregiver.caregiver_id, patient.patient_id);

    return { success: true, caregiver, patient };
  }

  public async getCaregiverAssignedPatients(caregiverId: string): Promise<RegisteredPatient[]> {
    const assignedIds = this.caregiverAssignments
      .filter(a => a.caregiver_id === caregiverId)
      .map(a => a.patient_id);

    // Return the matching registered patients (or all if caregiver is demo lead)
    const matches = this.registeredPatients.filter(p => assignedIds.includes(p.patient_id));
    if (matches.length > 0) return matches;

    // Fallback if none specifically mapped yet: return all registered patients
    return [...this.registeredPatients];
  }

  public async assignPatientToCaregiver(caregiverId: string, patientId: string): Promise<CaregiverPatientAssignment> {
    const existing = this.caregiverAssignments.find(
      a => a.caregiver_id === caregiverId && a.patient_id === patientId
    );
    if (existing) return existing;

    const assignment: CaregiverPatientAssignment = {
      id: `cpa-${Date.now()}-${patientId}`,
      caregiver_id: caregiverId,
      patient_id: patientId,
      assigned_at: new Date().toISOString(),
    };
    this.caregiverAssignments.push(assignment);
    this.persistState();
    return assignment;
  }

  // ==========================================
  // REMINDERS & DAILY ROUTINE METHODS
  // ==========================================

  public async createScheduledReminder(data: {
    patient_id: string;
    caregiver_id: string;
    reminder_title: string;
    reminder_description: string;
    reminder_category: ReminderCategory;
    reminder_date: string;
    reminder_time: string;
    repeat_frequency: ReminderRepeatFrequency;
    repeat_days?: string[];
    optional_instructions?: string;
    is_active?: boolean;
  }): Promise<ScheduledReminder> {
    const reminder_id = `srem-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const nowIso = new Date().toISOString();

    const newReminder: ScheduledReminder = {
      reminder_id,
      patient_id: data.patient_id,
      caregiver_id: data.caregiver_id,
      reminder_title: data.reminder_title.trim(),
      reminder_description: data.reminder_description.trim(),
      reminder_category: data.reminder_category,
      reminder_date: data.reminder_date,
      reminder_time: data.reminder_time,
      repeat_frequency: data.repeat_frequency,
      repeat_days: data.repeat_days || [],
      optional_instructions: data.optional_instructions?.trim() || '',
      is_active: data.is_active !== undefined ? data.is_active : true,
      created_at: nowIso,
      updated_at: nowIso,
    };

    this.scheduledReminders.unshift(newReminder);

    this.reminderHistory.unshift({
      history_id: `rhist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      reminder_id,
      patient_id: data.patient_id,
      action_type: 'created',
      action_timestamp: nowIso,
      actor_role: 'caregiver',
    });

    this.persistState();
    return newReminder;
  }

  public async updateScheduledReminder(
    reminderId: string,
    updates: Partial<ScheduledReminder>
  ): Promise<ScheduledReminder | null> {
    const idx = this.scheduledReminders.findIndex(r => r.reminder_id === reminderId);
    if (idx === -1) return null;

    const existing = this.scheduledReminders[idx];
    const nowIso = new Date().toISOString();
    const updated: ScheduledReminder = {
      ...existing,
      ...updates,
      updated_at: nowIso,
    };

    this.scheduledReminders[idx] = updated;

    this.reminderHistory.unshift({
      history_id: `rhist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      reminder_id: reminderId,
      patient_id: existing.patient_id,
      action_type: 'updated',
      action_timestamp: nowIso,
      actor_role: 'caregiver',
    });

    this.persistState();
    return updated;
  }

  public async deleteScheduledReminder(reminderId: string): Promise<boolean> {
    const existing = this.scheduledReminders.find(r => r.reminder_id === reminderId);
    if (!existing) return false;

    this.scheduledReminders = this.scheduledReminders.filter(r => r.reminder_id !== reminderId);
    this.reminderCompletions = this.reminderCompletions.filter(c => c.reminder_id !== reminderId);

    this.reminderHistory.unshift({
      history_id: `rhist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      reminder_id: reminderId,
      patient_id: existing.patient_id,
      action_type: 'deleted',
      action_timestamp: new Date().toISOString(),
      actor_role: 'caregiver',
    });

    this.persistState();
    return true;
  }

  public async toggleScheduledReminderActive(reminderId: string, isActive: boolean): Promise<ScheduledReminder | null> {
    return this.updateScheduledReminder(reminderId, { is_active: isActive });
  }

  public async getPatientScheduledReminders(patientId: string): Promise<ScheduledReminder[]> {
    return this.scheduledReminders.filter(r => r.patient_id === patientId);
  }

  public async getTodayReminders(patientId: string, targetDateStr?: string): Promise<TodayReminderView[]> {
    const todayStr = targetDateStr || new Date().toISOString().split('T')[0];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayDayName = dayNames[new Date(todayStr + 'T12:00:00').getDay()];

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const parseTimeToMinutes = (tStr: string): number => {
      try {
        const clean = tStr.trim();
        const isPM = clean.toUpperCase().includes('PM');
        const isAM = clean.toUpperCase().includes('AM');
        const numPart = clean.replace(/AM|PM/gi, '').trim();
        const parts = numPart.split(':');
        let hours = parseInt(parts[0], 10) || 0;
        const minutes = parseInt(parts[1], 10) || 0;
        if (isPM && hours < 12) hours += 12;
        if (isAM && hours === 12) hours = 0;
        return hours * 60 + minutes;
      } catch {
        return 0;
      }
    };

    const applicableReminders = this.scheduledReminders.filter(r => {
      if (r.patient_id !== patientId || !r.is_active) return false;

      if (r.repeat_frequency === 'Every Day') return true;
      if (r.repeat_frequency === 'Once') return r.reminder_date === todayStr;
      if (r.repeat_frequency === 'Selected Days of the Week') {
        return Array.isArray(r.repeat_days) && r.repeat_days.includes(todayDayName);
      }
      if (r.repeat_frequency === 'Custom Schedule') {
        return r.reminder_date === todayStr || (Array.isArray(r.repeat_days) && r.repeat_days.includes(todayDayName));
      }
      return false;
    });

    applicableReminders.sort((a, b) => parseTimeToMinutes(a.reminder_time) - parseTimeToMinutes(b.reminder_time));

    return applicableReminders.map(r => {
      const completion = this.reminderCompletions.find(
        c => c.reminder_id === r.reminder_id && c.completion_date === todayStr && c.patient_id === patientId
      );

      const reminderMinutes = parseTimeToMinutes(r.reminder_time);
      let status: 'completed' | 'pending' | 'missed' = 'pending';

      if (completion && completion.completion_status === 'completed') {
        status = 'completed';
      } else if (todayStr === new Date().toISOString().split('T')[0] && currentMinutes > reminderMinutes + 60) {
        status = 'missed';
      }

      const isDueNow = status !== 'completed' &&
        todayStr === new Date().toISOString().split('T')[0] &&
        Math.abs(currentMinutes - reminderMinutes) <= 30;

      return {
        ...r,
        completion_status: status,
        completed_at: completion?.completed_at || null,
        acknowledged_at: completion?.acknowledged_at || null,
        is_due_now: isDueNow,
      };
    });
  }

  public async markReminderCompleted(
    reminderId: string,
    patientId: string,
    targetDateStr?: string,
    completedBy: 'patient' | 'caregiver' = 'patient'
  ): Promise<ReminderCompletion> {
    const todayStr = targetDateStr || new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();

    const existingIdx = this.reminderCompletions.findIndex(
      c => c.reminder_id === reminderId && c.completion_date === todayStr && c.patient_id === patientId
    );

    let record: ReminderCompletion;
    if (existingIdx !== -1) {
      record = {
        ...this.reminderCompletions[existingIdx],
        completion_status: 'completed',
        completed_at: nowIso,
      };
      this.reminderCompletions[existingIdx] = record;
    } else {
      record = {
        completion_id: `rcomp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reminder_id: reminderId,
        patient_id: patientId,
        completion_status: 'completed',
        completed_at: nowIso,
        acknowledged_at: nowIso,
        completion_date: todayStr,
      };
      this.reminderCompletions.unshift(record);
    }

    this.reminderHistory.unshift({
      history_id: `rhist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      reminder_id: reminderId,
      patient_id: patientId,
      action_type: 'completed',
      action_timestamp: nowIso,
      actor_role: completedBy,
    });

    // Auto-generate caregiver notification (Module 4.2)
    const reminder = this.scheduledReminders.find(r => r.reminder_id === reminderId);
    const patient = this.registeredPatients.find(p => p.patient_id === patientId);
    const patName = patient?.full_name || 'Your patient';
    const remTitle = reminder?.reminder_title || 'a routine activity';
    const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const caregiverId = reminder?.caregiver_id || 'CG-2026-001';

    this.createNotificationSync({
      user_id: caregiverId,
      patient_id: patientId,
      reminder_id: reminderId,
      notification_message: `Your patient ${patName} has completed the ${remTitle} reminder at ${nowTimeStr}.`,
      notification_type: 'reminder_completed',
      reminder_title: remTitle,
    });

    this.persistState();
    return record;
  }

  public async acknowledgeReminder(
    reminderId: string,
    patientId: string,
    targetDateStr?: string
  ): Promise<ReminderCompletion> {
    const todayStr = targetDateStr || new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();

    const existingIdx = this.reminderCompletions.findIndex(
      c => c.reminder_id === reminderId && c.completion_date === todayStr && c.patient_id === patientId
    );

    let record: ReminderCompletion;
    if (existingIdx !== -1) {
      record = {
        ...this.reminderCompletions[existingIdx],
        acknowledged_at: nowIso,
      };
      this.reminderCompletions[existingIdx] = record;
    } else {
      record = {
        completion_id: `rcomp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reminder_id: reminderId,
        patient_id: patientId,
        completion_status: 'pending',
        completed_at: null,
        acknowledged_at: nowIso,
        completion_date: todayStr,
      };
      this.reminderCompletions.unshift(record);
    }

    this.reminderHistory.unshift({
      history_id: `rhist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      reminder_id: reminderId,
      patient_id: patientId,
      action_type: 'acknowledged',
      action_timestamp: nowIso,
      actor_role: 'patient',
    });

    this.persistState();
    return record;
  }

  public async getTodayRoutineProgress(patientId: string, targetDateStr?: string): Promise<DailyRoutineProgress> {
    const reminders = await this.getTodayReminders(patientId, targetDateStr);
    const total = reminders.length;
    const completed = reminders.filter(r => r.completion_status === 'completed').length;
    const pending = reminders.filter(r => r.completion_status === 'pending').length;
    const missed = reminders.filter(r => r.completion_status === 'missed').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      pending,
      missed,
      percentage,
    };
  }

  public async getReminderHistory(patientId: string, reminderId?: string): Promise<ReminderHistory[]> {
    return this.reminderHistory.filter(h => {
      if (h.patient_id !== patientId) return false;
      if (reminderId && h.reminder_id !== reminderId) return false;
      return true;
    });
  }

  // ==========================================
  // DEDICATED NOTIFICATION SYSTEM METHODS
  // ==========================================

  public createNotificationSync(data: {
    user_id: string;
    patient_id?: string;
    reminder_id?: string;
    memory_id?: string;
    notification_message: string;
    notification_type: NotificationType;
    reminder_title?: string;
    optional_instructions?: string;
    scheduled_time?: string;
    is_read?: boolean;
    person_name?: string;
    correct_relationship?: string;
    selected_relationship?: string;
    question?: string;
    attempt_id?: string;
  }): NotificationItem {
    const notification: NotificationItem = {
      notification_id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user_id: data.user_id,
      patient_id: data.patient_id,
      reminder_id: data.reminder_id,
      memory_id: data.memory_id,
      notification_message: data.notification_message,
      notification_type: data.notification_type,
      is_read: data.is_read || false,
      created_at: new Date().toISOString(),
      reminder_title: data.reminder_title,
      optional_instructions: data.optional_instructions,
      scheduled_time: data.scheduled_time,
      person_name: data.person_name,
      correct_relationship: data.correct_relationship,
      selected_relationship: data.selected_relationship,
      question: data.question,
      attempt_id: data.attempt_id,
    };

    this.notifications.unshift(notification);
    this.persistState();
    return notification;
  }

  public async createNotification(data: {
    user_id: string;
    patient_id?: string;
    reminder_id?: string;
    memory_id?: string;
    notification_message: string;
    notification_type: NotificationType;
    reminder_title?: string;
    optional_instructions?: string;
    scheduled_time?: string;
    is_read?: boolean;
    person_name?: string;
    correct_relationship?: string;
    selected_relationship?: string;
    question?: string;
    attempt_id?: string;
  }): Promise<NotificationItem> {
    return this.createNotificationSync(data);
  }

  public async getNotifications(
    userId?: string, 
    patientId?: string, 
    role?: string
  ): Promise<NotificationItem[]> {
    return this.notifications.filter(n => {
      if (role === 'caregiver') {
        // Caregiver sees notifications directed to them or their assigned patient
        if (userId && n.user_id === userId) return true;
        if (patientId && n.patient_id === patientId && (n.notification_type === 'reminder_completed' || n.notification_type === 'memory_alert')) return true;
        return false;
      } else {
        // Patient sees notifications directed to their user_id or patient_id
        if (patientId && n.patient_id === patientId) return true;
        if (userId && n.user_id === userId) return true;
        return false;
      }
    });
  }

  public async getUnreadNotificationCount(
    userId?: string, 
    patientId?: string, 
    role?: string
  ): Promise<number> {
    const list = await this.getNotifications(userId, patientId, role);
    return list.filter(n => !n.is_read).length;
  }

  public async markNotificationAsRead(notificationId: string): Promise<boolean> {
    const idx = this.notifications.findIndex(n => n.notification_id === notificationId);
    if (idx === -1) return false;
    this.notifications[idx] = { ...this.notifications[idx], is_read: true };
    this.persistState();
    return true;
  }

  public async markAllNotificationsAsRead(userId?: string, patientId?: string, role?: string): Promise<void> {
    this.notifications = this.notifications.map(n => {
      let applies = false;
      if (role === 'caregiver') {
        applies = Boolean((userId && n.user_id === userId) || (patientId && n.patient_id === patientId && (n.notification_type === 'reminder_completed' || n.notification_type === 'memory_alert')));
      } else {
        applies = Boolean((patientId && n.patient_id === patientId) || (userId && n.user_id === userId));
      }
      return applies ? { ...n, is_read: true } : n;
    });
    this.persistState();
  }

  public async dismissNotification(notificationId: string): Promise<boolean> {
    const idx = this.notifications.findIndex(n => n.notification_id === notificationId);
    if (idx === -1) return false;
    // Dismissing marks it read without deleting the scheduled reminder
    this.notifications[idx] = { ...this.notifications[idx], is_read: true };
    this.persistState();
    return true;
  }

  public async triggerDueReminderNotifications(patientId: string): Promise<NotificationItem[]> {
    const todayList = await this.getTodayReminders(patientId);
    const todayStr = new Date().toISOString().split('T')[0];
    const patient = this.registeredPatients.find(p => p.patient_id === patientId);
    const patName = patient?.full_name || 'Friend';
    const newlyCreated: NotificationItem[] = [];

    for (const rem of todayList) {
      if (rem.is_due_now && rem.completion_status !== 'completed' && !rem.acknowledged_at) {
        // Prevent duplicate notification for same reminder on same day
        const existing = this.notifications.find(
          n => n.reminder_id === rem.reminder_id &&
               n.patient_id === patientId &&
               n.notification_type === 'due_reminder' &&
               n.created_at.startsWith(todayStr)
        );

        if (!existing) {
          const notif = this.createNotificationSync({
            user_id: patientId,
            patient_id: patientId,
            reminder_id: rem.reminder_id,
            notification_message: `Hello ${patName}! It is time for your ${rem.reminder_title} reminder. Please follow your caregiver's instructions.`,
            notification_type: 'due_reminder',
            reminder_title: rem.reminder_title,
            optional_instructions: rem.optional_instructions || rem.reminder_description,
            scheduled_time: rem.reminder_time,
          });
          newlyCreated.push(notif);
        }
      }
    }

    return newlyCreated;
  }

  // ==========================================
  // Memory Identification Attempts & Alerts
  // ==========================================

  public async recordMemoryIdentificationAttempt(data: {
    patient_id: string;
    memory_id: string;
    question: string;
    selected_answer: string;
    correct_answer: string;
    is_correct: boolean;
    caregiver_id?: string;
  }): Promise<MemoryIdentificationAttempt> {
    const pat = this.registeredPatients.find(p => p.patient_id === data.patient_id);
    const mem = this.personalMemories.find(m => m.memory_id === data.memory_id);
    const cgId = data.caregiver_id || this.caregiverAssignments.find(a => a.patient_id === data.patient_id)?.caregiver_id || 'CG-2026-001';
    const nowIso = new Date().toISOString();
    const attemptId = `matt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const attempt: MemoryIdentificationAttempt = {
      attempt_id: attemptId,
      patient_id: data.patient_id,
      patient_username: pat?.username || data.patient_id,
      patient_full_name: pat?.full_name || 'Patient',
      caregiver_id: cgId,
      memory_id: data.memory_id,
      person_name: mem?.person_name || 'Family Member',
      image_path: mem?.image_path || '',
      question: data.question,
      selected_answer: data.selected_answer,
      correct_answer: data.correct_answer,
      is_correct: data.is_correct,
      attempted_at: nowIso,
      notification_status: 'sent',
    };

    this.memoryAttempts.unshift(attempt);

    // If incorrect, automatically notify the assigned caregiver!
    if (!data.is_correct) {
      const formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const notifMsg = `Memory Identification Alert!\nPatient: ${pat?.username || data.patient_id}\nMemory: ${mem?.person_name || 'Family Member'}\nQuestion: ${data.question}\nSelected Answer: ${data.selected_answer}\nCorrect Answer: ${data.correct_answer}\nStatus: Incorrect Response\nTime: ${formattedTime}`;

      this.createNotificationSync({
        user_id: cgId,
        patient_id: data.patient_id,
        reminder_id: data.memory_id,
        memory_id: data.memory_id,
        notification_message: notifMsg,
        notification_type: 'memory_alert',
        reminder_title: `Memory Identification Alert: ${mem?.person_name || 'Family Member'}`,
        optional_instructions: `Patient selected "${data.selected_answer}" instead of "${data.correct_answer}".`,
        scheduled_time: formattedTime,
        is_read: false,
        person_name: mem?.person_name,
        correct_relationship: data.correct_answer,
        selected_relationship: data.selected_answer,
        question: data.question,
        attempt_id: attemptId,
      });
    }

    this.persistState();
    return attempt;
  }

  public async getMemoryIdentificationAttempts(
    patientId?: string, 
    caregiverId?: string, 
    isCorrect?: boolean
  ): Promise<MemoryIdentificationAttempt[]> {
    return this.memoryAttempts.filter(a => {
      if (patientId && a.patient_id !== patientId) return false;
      if (caregiverId && a.caregiver_id !== caregiverId) return false;
      if (isCorrect !== undefined && a.is_correct !== isCorrect) return false;
      return true;
    });
  }

  public async updateMemoryAttemptReview(
    attemptId: string, 
    status: 'sent' | 'reviewed' = 'reviewed', 
    notes?: string
  ): Promise<boolean> {
    const idx = this.memoryAttempts.findIndex(a => a.attempt_id === attemptId);
    if (idx === -1) return false;
    this.memoryAttempts[idx] = {
      ...this.memoryAttempts[idx],
      notification_status: status,
      ...(notes !== undefined ? { caregiver_notes: notes } : {}),
    };
    this.persistState();
    return true;
  }

  public async getMemoryActivitySummary(patientId: string): Promise<MemoryActivitySummary> {
    const cards = this.personalMemories.filter(m => m.patient_id === patientId);
    const attempts = this.memoryAttempts.filter(a => a.patient_id === patientId);
    const correct = attempts.filter(a => a.is_correct).length;
    const incorrect = attempts.filter(a => !a.is_correct).length;
    const recentAlerts = attempts.filter(a => !a.is_correct).slice(0, 5);

    return {
      total_cards: cards.length,
      correct_attempts: correct,
      incorrect_attempts: incorrect,
      total_activities: attempts.length,
      recent_alerts: recentAlerts,
    };
  }

  // ==========================================
  // PHYSICAL EXERCISE THERAPY METHODS
  // ==========================================

  public async recordExerciseSession(data: any): Promise<ExerciseSession> {
    const sessionId = data.session_id || data.id || `ex-sess-${Date.now()}`;
    const nowIso = data.completed_at || new Date().toISOString();

    const session: ExerciseSession = {
      session_id: sessionId,
      patient_id: data.patient_id,
      caregiver_id: data.caregiver_id || 'CG-2026-001',
      activity_id: data.activity_id,
      activity_name: data.activity_name,
      category: data.category,
      category_label: data.category_label || data.category,
      difficulty_level: data.difficulty_level || 'beginner',
      posture_mode: data.posture_mode || data.posture || 'seated',
      posture: data.posture || data.posture_mode || 'seated',
      duration_seconds: data.duration_seconds || 0,
      completed_reps: data.completed_reps ?? data.repetitions_completed ?? 0,
      repetitions_completed: data.completed_reps ?? data.repetitions_completed ?? 0,
      target_reps: data.target_reps ?? data.target_repetitions ?? 5,
      target_repetitions: data.target_reps ?? data.target_repetitions ?? 5,
      completed: data.completed ?? true,
      avatar_gender: data.avatar_gender || 'male',
      started_at: data.started_at || nowIso,
      completed_at: nowIso,
      caregiver_notes: data.caregiver_notes,
    };

    this.exerciseSessions.unshift(session);
    this.persistState();
    return session;
  }

  public async getExerciseSessions(patientId?: string): Promise<ExerciseSession[]> {
    if (patientId) {
      return this.exerciseSessions.filter(s => s.patient_id === patientId);
    }
    return this.exerciseSessions;
  }

  public async getExerciseSummary(patientId: string): Promise<ExerciseSummary> {
    const sessions = await this.getExerciseSessions(patientId);
    const totalDurationMinutes = Math.round(sessions.reduce((acc, s) => acc + s.duration_seconds, 0) / 60);
    const categoryBreakdown: Record<string, number> = {};
    let totalCompletedReps = 0;
    let totalTargetReps = 0;
    sessions.forEach(s => {
      const key = s.category_label || s.category;
      categoryBreakdown[key] = (categoryBreakdown[key] || 0) + 1;
      totalCompletedReps += s.completed_reps || 0;
      totalTargetReps += s.target_reps || 1;
    });
    const avgRate = totalTargetReps > 0 ? Math.round((totalCompletedReps / totalTargetReps) * 100) : 100;
    const sortedCategories = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]);
    const mostFreq = sortedCategories.length > 0 ? sortedCategories[0][0] : 'Seated Exercises';
    const plan = await this.getExercisePlan(patientId);

    return {
      total_sessions: sessions.length,
      total_duration_minutes: totalDurationMinutes,
      category_breakdown: categoryBreakdown,
      categoryBreakdown: categoryBreakdown,
      recent_sessions: sessions.slice(0, 10),
      current_plan: plan,
      totalSessions: sessions.length,
      totalMinutes: totalDurationMinutes,
      averageCompletionRate: Math.min(100, avgRate),
      mostFrequentCategory: mostFreq,
    };
  }

  public async getGames(): Promise<GameDefinition[]> {
    return this.getGameDefinitions();
  }

  public async recordGameSession(session: any): Promise<any> {
    return this.recordSession({
      id: session.session_id || session.id || `sess-${Date.now()}`,
      patient_user_id: session.user_id || 'user-patient-01',
      game_id: session.game_id,
      started_at: session.played_at || new Date().toISOString(),
      ended_at: session.played_at || new Date().toISOString(),
      status: 'completed',
      difficulty_start: 1,
      difficulty_end: 1,
      questions_attempted: session.total_questions || 5,
      correct_answers: session.correct_answers || 5,
      hints_used: 0,
      completion_rate: session.score || 100,
      average_response_time_ms: 2000,
      sync_status: 'synced',
    });
  }

  public async getExercisePlan(patientId: string): Promise<ExercisePlan> {
    const plan = this.exercisePlans.find(p => p.patient_id === patientId && p.is_active);
    if (plan) return plan;
    return {
      plan_id: `plan-${Date.now()}`,
      patient_id: patientId,
      caregiver_id: 'CG-2026-001',
      preferred_category: 'seated-exercises',
      target_duration_minutes: 10,
      target_repetitions: 5,
      preferred_posture: 'seated',
      difficulty_level: 'Beginner',
      rest_interval_seconds: 15,
      schedule_time: '10:00 AM',
      is_active: true,
      updated_at: new Date().toISOString(),
    };
  }

  public async saveExercisePlan(planData: Partial<ExercisePlan> & { patient_id: string }): Promise<ExercisePlan> {
    const idx = this.exercisePlans.findIndex(p => p.patient_id === planData.patient_id);
    const nowIso = new Date().toISOString();
    if (idx !== -1) {
      this.exercisePlans[idx] = {
        ...this.exercisePlans[idx],
        ...planData,
        updated_at: nowIso,
      };
      this.persistState();
      return this.exercisePlans[idx];
    } else {
      const newPlan: ExercisePlan = {
        plan_id: `plan-${Date.now()}`,
        patient_id: planData.patient_id,
        caregiver_id: planData.caregiver_id || 'CG-2026-001',
        preferred_category: planData.preferred_category || 'seated-exercises',
        target_duration_minutes: planData.target_duration_minutes || 10,
        target_repetitions: planData.target_repetitions || 5,
        preferred_posture: planData.preferred_posture || 'seated',
        difficulty_level: planData.difficulty_level || 'Beginner',
        rest_interval_seconds: planData.rest_interval_seconds || 15,
        schedule_time: planData.schedule_time || '10:00 AM',
        is_active: true,
        updated_at: nowIso,
      };
      this.exercisePlans.unshift(newPlan);
      this.persistState();
      return newPlan;
    }
  }

}

export const repo = AppRepository.getInstance();
