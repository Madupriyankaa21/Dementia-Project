-- SmritiNER: SIH26003 AI-Powered Cognitive Gaming & Memory Assistance
-- Migration 001: Initial Relational Schema
-- Standard: PostgreSQL 15+ / Supabase compliant

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Base role & user table)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('patient', 'caregiver', 'admin')),
    display_name VARCHAR(120) NOT NULL,
    preferred_language VARCHAR(30) NOT NULL DEFAULT 'as', -- 'as' (Assamese), 'en', 'mni', 'kha', 'lus', 'nag', 'brx'
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Patient Profiles
CREATE TABLE IF NOT EXISTS public.patient_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    preferred_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    cultural_preferences JSONB NOT NULL DEFAULT '{"state": "Assam", "music": true, "festivals": ["Bihu"], "interests": ["Folk Music", "Tea Gardens", "Weaving"]}'::jsonb,
    accessibility_preferences JSONB NOT NULL DEFAULT '{"textSize": "large", "highContrast": false, "reducedMotion": false, "audioGuidance": true}'::jsonb,
    onboarding_completed BOOLEAN NOT NULL DEFAULT false,
    consent_settings JSONB NOT NULL DEFAULT '{"shareAnalyticsWithCaregiver": true, "enableAdaptiveDifficulty": true, "allowGentleReminders": true, "visionExperimentOptIn": false}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Caregiver Profiles
CREATE TABLE IF NOT EXISTS public.caregiver_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    display_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30),
    organization VARCHAR(150),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Caregiver-Patient Links (Strict authorization pairing)
CREATE TABLE IF NOT EXISTS public.caregiver_patient_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    caregiver_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    patient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    relationship VARCHAR(60) NOT NULL, -- e.g., 'Daughter', 'Son', 'Primary Nurse', 'Spouse', 'Community Volunteer'
    permissions JSONB NOT NULL DEFAULT '{"canViewAnalytics": true, "canManageMemories": true, "canEditReminders": true, "canAdjustSettings": true}'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'revoked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    revoked_at TIMESTAMPTZ,
    UNIQUE(caregiver_user_id, patient_user_id)
);

-- 5. Game Definitions
CREATE TABLE IF NOT EXISTS public.game_definitions (
    id VARCHAR(50) PRIMARY KEY, -- 'picture-matching', 'sequence-recall', 'object-recognition', 'cultural-quiz'
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'visual_memory', 'working_memory', 'semantic_recognition', 'reminiscence'
    description TEXT NOT NULL,
    supported_languages TEXT[] NOT NULL DEFAULT ARRAY['en', 'as', 'mni', 'kha', 'lus'],
    difficulty_configuration JSONB NOT NULL,
    active BOOLEAN NOT NULL DEFAULT true
);

-- 6. Game Sessions
CREATE TABLE IF NOT EXISTS public.game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    game_id VARCHAR(50) NOT NULL REFERENCES public.game_definitions(id),
    started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    ended_at TIMESTAMPTZ,
    status VARCHAR(30) NOT NULL DEFAULT 'completed' CHECK (status IN ('in_progress', 'completed', 'paused', 'abandoned')),
    difficulty_start INT NOT NULL DEFAULT 1,
    difficulty_end INT NOT NULL DEFAULT 1,
    questions_attempted INT NOT NULL DEFAULT 0,
    correct_answers INT NOT NULL DEFAULT 0,
    hints_used INT NOT NULL DEFAULT 0,
    completion_rate NUMERIC(5,2) NOT NULL DEFAULT 100.0,
    average_response_time_ms INT DEFAULT 0,
    sync_status VARCHAR(20) NOT NULL DEFAULT 'synced' CHECK (sync_status IN ('synced', 'pending_upload', 'conflict'))
);

-- 7. Game Events (Granular question-level telemetry for explainable adaptation)
CREATE TABLE IF NOT EXISTS public.game_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
    event_idempotency_key VARCHAR(120) UNIQUE NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'question_presented', 'answer_submitted', 'hint_requested', 'pause', 'resume'
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    question_id VARCHAR(100),
    difficulty_level INT NOT NULL DEFAULT 1,
    is_correct BOOLEAN,
    response_time_ms INT,
    hint_used BOOLEAN NOT NULL DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- 8. Memory Items (Family companion cards & reminiscence media)
CREATE TABLE IF NOT EXISTS public.memory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_by_user_id UUID NOT NULL REFERENCES public.profiles(id),
    item_type VARCHAR(30) NOT NULL CHECK (item_type IN ('person', 'place', 'event', 'routine', 'tradition')),
    title VARCHAR(120) NOT NULL,
    description TEXT,
    relationship VARCHAR(60), -- e.g. 'Elder Sister', 'Granddaughter'
    event_date VARCHAR(50),
    storage_path TEXT, -- protected bucket path
    language VARCHAR(20) NOT NULL DEFAULT 'as',
    consent_status VARCHAR(30) NOT NULL DEFAULT 'approved' CHECK (consent_status IN ('draft', 'approved', 'revoked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. Reminders & Daily Routines
CREATE TABLE IF NOT EXISTS public.reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_by_user_id UUID NOT NULL REFERENCES public.profiles(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    scheduled_at TIME NOT NULL, -- e.g. '08:30:00'
    recurrence_rule VARCHAR(50) NOT NULL DEFAULT 'daily', -- 'daily', 'weekdays', 'evening'
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'dismissed', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. Reminder Events (Tracking adherence gently without punishment)
CREATE TABLE IF NOT EXISTS public.reminder_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reminder_id UUID NOT NULL REFERENCES public.reminders(id) ON DELETE CASCADE,
    patient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_type VARCHAR(40) NOT NULL CHECK (event_type IN ('acknowledged', 'completed', 'snoozed', 'missed')),
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. Caregiver Notes & Observations
CREATE TABLE IF NOT EXISTS public.caregiver_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    caregiver_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 12. Personalization Settings & Adaptation State
CREATE TABLE IF NOT EXISTS public.personalization_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    preferred_games TEXT[] NOT NULL DEFAULT ARRAY['picture-matching', 'cultural-quiz'],
    difficulty_preferences JSONB NOT NULL DEFAULT '{"picture-matching": 1, "sequence-recall": 1, "object-recognition": 1, "cultural-quiz": 1}'::jsonb,
    session_duration_preference VARCHAR(30) NOT NULL DEFAULT 'medium', -- 'short' (5m), 'medium' (10m), 'gentle'
    audio_enabled BOOLEAN NOT NULL DEFAULT true,
    last_adaptation_reason TEXT DEFAULT 'Initial baseline configuration established.',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 13. Cultural Content Library (Northeast India specific assets & folklore)
CREATE TABLE IF NOT EXISTS public.cultural_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(150) NOT NULL,
    category VARCHAR(60) NOT NULL, -- 'festival', 'handicraft', 'music', 'cuisine', 'nature', 'folklore'
    region VARCHAR(60) NOT NULL,   -- 'Assam', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Arunachal Pradesh', 'Tripura', 'Sikkim'
    language VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    media_path TEXT,
    source_attribution TEXT NOT NULL,
    license VARCHAR(60) NOT NULL DEFAULT 'Public Domain / Culturally Curated Fair Use',
    review_status VARCHAR(30) NOT NULL DEFAULT 'verified' CHECK (review_status IN ('draft', 'verified', 'flagged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 14. Consent Records (Digital Personal Data Protection Act, 2023 Compliance)
CREATE TABLE IF NOT EXISTS public.consent_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    consent_type VARCHAR(60) NOT NULL, -- 'caregiver_telemetry_share', 'audio_voice_guidance', 'reminiscence_media_storage', 'experimental_vision'
    consent_status VARCHAR(30) NOT NULL DEFAULT 'granted' CHECK (consent_status IN ('granted', 'withdrawn')),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    revoked_at TIMESTAMPTZ,
    policy_version VARCHAR(20) NOT NULL DEFAULT 'DPDPA-2023-v1.0'
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_game_sessions_patient ON public.game_sessions(patient_user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_events_session ON public.game_events(session_id);
CREATE INDEX IF NOT EXISTS idx_memory_items_patient ON public.memory_items(patient_user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_patient ON public.reminders(patient_user_id, status);
CREATE INDEX IF NOT EXISTS idx_caregiver_patient_links ON public.caregiver_patient_links(caregiver_user_id, patient_user_id);
