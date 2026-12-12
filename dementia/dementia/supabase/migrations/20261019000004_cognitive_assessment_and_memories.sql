-- SmritiNER: SIH26003 AI-Powered Cognitive Gaming & Memory Assistance
-- Migration 004: Patient Registration, Initial Cognitive Assessment & Personal Memories with Hints

-- 1. Patients Table
CREATE TABLE IF NOT EXISTS public.patients (
    patient_id VARCHAR(50) PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name VARCHAR(120) NOT NULL,
    age INT NOT NULL CHECK (age >= 40 AND age <= 120),
    gender VARCHAR(30) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(30) NOT NULL,
    username VARCHAR(60) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    emergency_contact TEXT NOT NULL,
    initial_assessment_completed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Assessments Table
CREATE TABLE IF NOT EXISTS public.assessments (
    assessment_id VARCHAR(50) PRIMARY KEY,
    patient_id VARCHAR(50) NOT NULL REFERENCES public.patients(patient_id) ON DELETE CASCADE,
    total_score INT NOT NULL,
    percentage NUMERIC(5,2) NOT NULL,
    memory_score NUMERIC(5,2) NOT NULL,
    attention_score NUMERIC(5,2) NOT NULL,
    recognition_score NUMERIC(5,2) NOT NULL,
    problem_solving_score NUMERIC(5,2) NOT NULL,
    logical_thinking_score NUMERIC(5,2) NOT NULL,
    assessment_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Assessment Answers Table
CREATE TABLE IF NOT EXISTS public.assessment_answers (
    answer_id VARCHAR(50) PRIMARY KEY,
    assessment_id VARCHAR(50) NOT NULL REFERENCES public.assessments(assessment_id) ON DELETE CASCADE,
    question_id VARCHAR(50) NOT NULL,
    patient_answer TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL
);

-- 4. Game Recommendations Table
CREATE TABLE IF NOT EXISTS public.game_recommendations (
    recommendation_id VARCHAR(50) PRIMARY KEY,
    patient_id VARCHAR(50) NOT NULL REFERENCES public.patients(patient_id) ON DELETE CASCADE,
    game_id VARCHAR(50) NOT NULL REFERENCES public.game_definitions(id) ON DELETE CASCADE,
    recommendation_reason TEXT NOT NULL,
    difficulty_level VARCHAR(30) NOT NULL DEFAULT 'Beginner',
    recommended_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Personal Memories Table (With Progressive Hints)
CREATE TABLE IF NOT EXISTS public.personal_memories (
    memory_id VARCHAR(50) PRIMARY KEY,
    patient_id VARCHAR(50) NOT NULL REFERENCES public.patients(patient_id) ON DELETE CASCADE,
    image_path TEXT NOT NULL,
    person_name VARCHAR(120) NOT NULL,
    relationship VARCHAR(60) NOT NULL,
    personal_story TEXT NOT NULL,
    hint_1 TEXT NOT NULL,
    hint_2 TEXT NOT NULL,
    hint_3 TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Memory History Table
CREATE TABLE IF NOT EXISTS public.memory_history (
    history_id VARCHAR(50) PRIMARY KEY,
    patient_id VARCHAR(50) NOT NULL REFERENCES public.patients(patient_id) ON DELETE CASCADE,
    memory_id VARCHAR(50) NOT NULL REFERENCES public.personal_memories(memory_id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for Fast Querying
CREATE INDEX IF NOT EXISTS idx_assessments_patient_id ON public.assessments(patient_id);
CREATE INDEX IF NOT EXISTS idx_recs_patient_id ON public.game_recommendations(patient_id);
CREATE INDEX IF NOT EXISTS idx_memories_patient_id ON public.personal_memories(patient_id);

