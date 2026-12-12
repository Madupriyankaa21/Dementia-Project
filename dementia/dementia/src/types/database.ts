// SmritiNER - TypeScript Database Entity Definitions
// Aligned with PostgreSQL / Supabase Schema

export type UserRole = 'patient' | 'caregiver' | 'admin';

export interface Profile {
  id: string;
  role: UserRole;
  display_name: string;
  preferred_language: string; // 'as' | 'en' | 'mni' | 'kha' | 'lus' | 'nag'
  created_at: string;
  updated_at: string;
}

export interface PatientPreferences {
  state: string; // e.g., 'Assam', 'Meghalaya', 'Manipur', 'Nagaland', 'Mizoram', 'Arunachal Pradesh'
  music: boolean;
  festivals: string[];
  interests: string[];
}

export interface AccessibilitySettings {
  textSize: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  reducedMotion: boolean;
  audioGuidance: boolean;
  speechRate: number; // 0.8 to 1.2
}

export interface ConsentSettings {
  shareAnalyticsWithCaregiver: boolean;
  enableAdaptiveDifficulty: boolean;
  allowGentleReminders: boolean;
  visionExperimentOptIn: boolean;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  preferred_name: string;
  date_of_birth?: string;
  cultural_preferences: PatientPreferences;
  accessibility_preferences: AccessibilitySettings;
  onboarding_completed: boolean;
  consent_settings: ConsentSettings;
  created_at: string;
  updated_at: string;
}

export interface CaregiverProfile {
  id: string;
  user_id: string;
  display_name: string;
  phone?: string;
  organization?: string;
  created_at: string;
}

export interface CaregiverPatientLink {
  id: string;
  caregiver_user_id: string;
  patient_user_id: string;
  relationship: string;
  permissions: {
    canViewAnalytics: boolean;
    canManageMemories: boolean;
    canEditReminders: boolean;
    canAdjustSettings: boolean;
  };
  status: 'active' | 'pending' | 'revoked';
  created_at: string;
  revoked_at?: string;
}

export type GameCategory = 'visual_memory' | 'working_memory' | 'semantic_recognition' | 'reminiscence';

export interface GameDefinition {
  id: string;
  name: string;
  category: GameCategory;
  description: string;
  supported_languages: string[];
  difficulty_configuration: {
    levels: number;
    [key: string]: any;
  };
  active: boolean;
}

export type SessionStatus = 'in_progress' | 'completed' | 'paused' | 'abandoned';
export type SyncStatus = 'synced' | 'pending_upload' | 'conflict';

export interface GameSession {
  id: string;
  patient_user_id: string;
  game_id: string;
  started_at: string;
  ended_at?: string;
  status: SessionStatus;
  difficulty_start: number;
  difficulty_end: number;
  questions_attempted: number;
  correct_answers: number;
  hints_used: number;
  completion_rate: number;
  average_response_time_ms: number;
  sync_status: SyncStatus;
}

export type GameEventType = 
  | 'session_started'
  | 'question_presented'
  | 'answer_submitted'
  | 'hint_requested'
  | 'pause'
  | 'resume'
  | 'session_completed'
  | 'session_abandoned';

export interface GameEvent {
  id: string;
  session_id: string;
  event_idempotency_key: string;
  event_type: GameEventType;
  occurred_at: string;
  question_id?: string;
  difficulty_level: number;
  is_correct?: boolean;
  response_time_ms?: number;
  hint_used: boolean;
  metadata?: Record<string, any>;
}

export type MemoryItemType = 'person' | 'place' | 'event' | 'routine' | 'tradition';

export interface MemoryItem {
  id: string;
  patient_user_id: string;
  created_by_user_id: string;
  item_type: MemoryItemType;
  title: string;
  description?: string;
  relationship?: string;
  event_date?: string;
  storage_path?: string; // image or icon path
  audio_url?: string;
  language: string;
  consent_status: 'draft' | 'approved' | 'revoked';
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  patient_user_id: string;
  created_by_user_id: string;
  title: string;
  description?: string;
  scheduled_at: string; // '08:30:00'
  recurrence_rule: 'daily' | 'weekdays' | 'morning' | 'evening';
  status: 'active' | 'completed' | 'dismissed' | 'inactive';
  icon?: string;
  created_at: string;
}

export interface ReminderEvent {
  id: string;
  reminder_id: string;
  patient_user_id: string;
  event_type: 'acknowledged' | 'completed' | 'snoozed' | 'missed';
  occurred_at: string;
}

export interface CaregiverNote {
  id: string;
  patient_user_id: string;
  caregiver_user_id: string;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface PersonalizationSettings {
  id: string;
  patient_user_id: string;
  preferred_games: string[];
  difficulty_preferences: Record<string, number>;
  session_duration_preference: 'short' | 'medium' | 'gentle';
  audio_enabled: boolean;
  last_adaptation_reason: string;
  updated_at: string;
}

export interface CulturalContent {
  id: string;
  title: string;
  category: 'festival' | 'heritage' | 'music' | 'handicraft' | 'nature' | 'cuisine';
  region: string;
  language: string;
  description: string;
  media_path?: string;
  source_attribution: string;
  license: string;
  review_status: 'draft' | 'verified' | 'flagged';
  created_at: string;
}

export interface ConsentRecord {
  id: string;
  subject_user_id: string;
  consent_type: string;
  consent_status: 'granted' | 'withdrawn';
  recorded_at: string;
  revoked_at?: string;
  policy_version: string;
}

// ==========================================
// NEW FEATURE 1: Patient Accounts & Assessments
// ==========================================

export interface RegisteredPatient {
  patient_id: string; // Unique Patient ID (e.g. 'PID-2026-001')
  user_id: string;    // Auth user ID mapping (e.g. 'user-patient-01')
  full_name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  email: string;
  phone: string;
  username: string;
  password_hash: string;
  emergency_contact: string;
  created_at: string;
  initial_assessment_completed: boolean;
}

export type CognitiveCategory = 
  | 'memory' 
  | 'attention' 
  | 'recognition' 
  | 'problem_solving' 
  | 'logical_thinking';

export interface AssessmentRecord {
  assessment_id: string;
  patient_id: string;
  total_score: number;
  percentage: number;
  memory_score: number;
  attention_score: number;
  recognition_score: number;
  problem_solving_score: number;
  logical_thinking_score: number;
  assessment_date: string;
}

export interface AssessmentAnswerRecord {
  answer_id: string;
  assessment_id: string;
  question_id: string;
  patient_answer: string;
  correct_answer: string;
  is_correct: boolean;
}

export interface StoredGameRecommendation {
  recommendation_id: string;
  patient_id: string;
  game_id: string;
  game_name: string;
  recommendation_reason: string;
  difficulty_level: 'Beginner' | 'Medium' | 'Advanced';
  category: string;
  recommended_date: string;
}

// ==========================================
// NEW FEATURE 2: Personalized Memories with Hints
// ==========================================

export interface PersonalMemory {
  memory_id: string;
  patient_id: string;
  image_path: string; // Base64 or URL path
  person_name: string;
  relationship: string;
  personal_story: string;
  hint_1: string;
  hint_2: string;
  hint_3: string;
  additional_hints?: string[];
  created_at: string;
  updated_at: string;
}

export interface MemoryHistoryRecord {
  history_id: string;
  patient_id: string;
  memory_id: string;
  viewed_at: string;
}

export interface MemoryInteractionRecord {
  interaction_id: string;
  patient_id: string;
  memory_id: string;
  question_stage: number; // 1 to 5
  patient_answer: string;
  hints_viewed: number; // 0 to 3
  answer_revealed: boolean;
  interaction_date: string;
  person_name?: string;
  relationship?: string;
}

// ==========================================
// NEW MODULE: Caregiver Portal & Assignments
// ==========================================

export interface RegisteredCaregiver {
  caregiver_id: string; // e.g. 'CG-2026-001'
  caregiver_name: string;
  username: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface CaregiverPatientAssignment {
  id: string;
  caregiver_id: string;
  patient_id: string;
  assigned_at: string;
}

// ==========================================
// NEW MODULE: Reminders & Daily Routine
// ==========================================

export type ReminderCategory =
  | 'Medication Reminder'
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Drinking Water'
  | 'Exercise / Walking'
  | 'Personal Hygiene'
  | 'Doctor Appointment'
  | 'Sleep Time'
  | 'Other Daily Activities';

export type ReminderRepeatFrequency =
  | 'Once'
  | 'Every Day'
  | 'Selected Days of the Week'
  | 'Custom Schedule';

export type ReminderCompletionStatus = 'completed' | 'pending' | 'missed';

export interface ScheduledReminder {
  reminder_id: string;
  patient_id: string;
  caregiver_id: string;
  reminder_title: string;
  reminder_description: string;
  reminder_category: ReminderCategory;
  reminder_date: string; // YYYY-MM-DD
  reminder_time: string; // e.g. '08:30 AM' or '08:30'
  repeat_frequency: ReminderRepeatFrequency;
  repeat_days?: string[]; // e.g. ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  optional_instructions?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReminderCompletion {
  completion_id: string;
  reminder_id: string;
  patient_id: string;
  completion_status: ReminderCompletionStatus;
  completed_at: string | null;
  acknowledged_at: string | null;
  completion_date: string; // YYYY-MM-DD
}

export interface ReminderHistory {
  history_id: string;
  reminder_id: string;
  patient_id: string;
  action_type: 'created' | 'completed' | 'acknowledged' | 'updated' | 'deactivated' | 'deleted';
  action_timestamp: string;
  actor_role?: 'patient' | 'caregiver';
}

export interface TodayReminderView extends ScheduledReminder {
  completion_status: ReminderCompletionStatus;
  completed_at: string | null;
  acknowledged_at: string | null;
  is_due_now?: boolean;
}

export interface DailyRoutineProgress {
  total: number;
  completed: number;
  pending: number;
  missed: number;
  percentage: number;
}

// ==========================================
// NEW MODULE: Dedicated Notification System
// ==========================================

export type NotificationType = 
  | 'due_reminder' 
  | 'reminder_completed' 
  | 'reminder_acknowledged' 
  | 'memory_alert'
  | 'system';

export interface NotificationItem {
  notification_id: string;
  user_id: string; // Recipient user or role id
  patient_id?: string;
  reminder_id?: string;
  memory_id?: string;
  notification_message: string;
  notification_type: NotificationType;
  is_read: boolean;
  created_at: string;
  reminder_title?: string;
  optional_instructions?: string;
  scheduled_time?: string;
  // Memory Identification Alert metadata
  person_name?: string;
  correct_relationship?: string;
  selected_relationship?: string;
  question?: string;
  attempt_id?: string;
}

export interface MemoryIdentificationAttempt {
  attempt_id: string;
  patient_id: string;
  patient_username?: string;
  patient_full_name?: string;
  caregiver_id: string;
  memory_id: string;
  person_name?: string;
  image_path?: string;
  question: string;
  selected_answer: string;
  correct_answer: string;
  is_correct: boolean;
  attempted_at: string;
  notification_status: 'sent' | 'reviewed';
  caregiver_notes?: string;
}

export interface MemoryActivitySummary {
  total_cards: number;
  correct_attempts: number;
  incorrect_attempts: number;
  total_activities: number;
  recent_alerts: MemoryIdentificationAttempt[];
}

// ==========================================
// NEW MODULE: Avatar-Based Physical Exercise Therapy
// ==========================================

export type ExerciseCategory = 
  | 'walking' 
  | 'seated-exercises' 
  | 'seated'
  | 'stretching' 
  | 'balance' 
  | 'movement-sequences'
  | 'sequence';

export type ExerciseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'beginner' | 'intermediate' | 'advanced';
export type ExercisePosture = 'seated' | 'standing';
export type AvatarGender = 'male' | 'female';

export interface ExerciseSession {
  session_id: string;
  patient_id: string;
  caregiver_id?: string;
  activity_id: string;
  activity_name: string;
  category: ExerciseCategory;
  category_label?: string;
  difficulty_level?: ExerciseDifficulty;
  posture?: ExercisePosture;
  posture_mode?: ExercisePosture;
  duration_seconds: number;
  repetitions_completed?: number;
  completed_reps?: number;
  target_repetitions?: number;
  target_reps?: number;
  completed: boolean;
  avatar_gender: AvatarGender;
  started_at: string;
  completed_at: string;
  caregiver_notes?: string;
}

export interface ExercisePlan {
  plan_id: string;
  patient_id: string;
  caregiver_id: string;
  preferred_category: ExerciseCategory;
  target_duration_minutes: number;
  target_repetitions: number;
  preferred_posture?: ExercisePosture;
  posture_mode?: ExercisePosture;
  difficulty_level?: ExerciseDifficulty;
  difficulty?: ExerciseDifficulty;
  rest_interval_seconds: number;
  schedule_time?: string;
  clinical_notes?: string;
  is_active: boolean;
  updated_at?: string;
  last_updated?: string;
}

export interface ExerciseSummary {
  total_sessions: number;
  total_duration_minutes: number;
  category_breakdown: Record<string, number>;
  categoryBreakdown?: Record<string, number>;
  recent_sessions: ExerciseSession[];
  current_plan?: ExercisePlan;
  totalSessions: number;
  totalMinutes: number;
  averageCompletionRate: number;
  mostFrequentCategory: string;
}

export interface ExerciseStep {
  step_id: string;
  name: string;
  regional_name?: string;
  tamil_name?: string;
  instruction: string;
  regional_instruction?: string;
  tamil_instruction?: string;
  animation_action: string;
  duration_seconds: number;
  repetitions: number;
  is_rest?: boolean;
}

export interface ExerciseActivityDefinition {
  activity_id: string;
  title: string;
  regional_title?: string;
  tamil_title?: string;
  category: ExerciseCategory;
  difficulty: ExerciseDifficulty;
  posture: ExercisePosture;
  estimated_minutes: number;
  description: string;
  safety_advice: string;
  icon: string;
  steps: ExerciseStep[];
}





