-- SmritiNER: SIH26003 AI-Powered Cognitive Gaming & Memory Assistance
-- Migration 002: Row Level Security (RLS) Policies
-- Enforcing strict patient-caregiver boundaries in PostgreSQL

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caregiver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caregiver_patient_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caregiver_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personalization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cultural_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

-- Helper function: Is user a caregiver of patient?
CREATE OR REPLACE FUNCTION public.is_caregiver_of(target_patient_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.caregiver_patient_links
    WHERE caregiver_user_id = auth.uid()
      AND patient_user_id = target_patient_id
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Profiles Policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Caregivers can view linked patients basic profile"
  ON public.profiles FOR SELECT
  USING (public.is_caregiver_of(id));

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- 2. Patient Profiles Policies
CREATE POLICY "Patients view own profile"
  ON public.patient_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Linked caregivers view patient profile"
  ON public.patient_profiles FOR SELECT
  USING (public.is_caregiver_of(user_id));

CREATE POLICY "Patients and authorized caregivers update patient profile"
  ON public.patient_profiles FOR UPDATE
  USING (auth.uid() = user_id OR public.is_caregiver_of(user_id));

-- 3. Caregiver Profiles Policies
CREATE POLICY "Caregiver views own profile"
  ON public.caregiver_profiles FOR ALL
  USING (auth.uid() = user_id);

-- 4. Caregiver-Patient Links
CREATE POLICY "Parties view their own links"
  ON public.caregiver_patient_links FOR SELECT
  USING (auth.uid() = caregiver_user_id OR auth.uid() = patient_user_id);

CREATE POLICY "Caregiver can create invitation link"
  ON public.caregiver_patient_links FOR INSERT
  WITH CHECK (auth.uid() = caregiver_user_id);

CREATE POLICY "Parties can revoke links"
  ON public.caregiver_patient_links FOR UPDATE
  USING (auth.uid() = caregiver_user_id OR auth.uid() = patient_user_id);

-- 5. Game Definitions (Read-only for all authenticated)
CREATE POLICY "Anyone authenticated can view active games"
  ON public.game_definitions FOR SELECT
  USING (active = true);

-- 6. Game Sessions Policies
CREATE POLICY "Patient can view and record own sessions"
  ON public.game_sessions FOR ALL
  USING (auth.uid() = patient_user_id);

CREATE POLICY "Caregiver can view linked patient sessions"
  ON public.game_sessions FOR SELECT
  USING (public.is_caregiver_of(patient_user_id));

-- 7. Game Events
CREATE POLICY "Patient can insert and view own game events"
  ON public.game_events FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.game_sessions
      WHERE id = game_events.session_id AND patient_user_id = auth.uid()
    )
  );

CREATE POLICY "Caregiver can view linked patient game events"
  ON public.game_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.game_sessions
      WHERE id = game_events.session_id AND public.is_caregiver_of(patient_user_id)
    )
  );

-- 8. Memory Items
CREATE POLICY "Patient can view approved memory items"
  ON public.memory_items FOR SELECT
  USING (auth.uid() = patient_user_id AND consent_status = 'approved');

CREATE POLICY "Caregiver can manage linked patient memory items"
  ON public.memory_items FOR ALL
  USING (public.is_caregiver_of(patient_user_id));

-- 9. Reminders
CREATE POLICY "Patient can view own active reminders"
  ON public.reminders FOR SELECT
  USING (auth.uid() = patient_user_id);

CREATE POLICY "Caregiver can view and manage linked patient reminders"
  ON public.reminders FOR ALL
  USING (public.is_caregiver_of(patient_user_id));

-- 10. Caregiver Notes
CREATE POLICY "Caregiver can create and view notes for linked patients"
  ON public.caregiver_notes FOR ALL
  USING (auth.uid() = caregiver_user_id AND public.is_caregiver_of(patient_user_id));

-- 11. Personalization Settings
CREATE POLICY "Patient views own personalization"
  ON public.personalization_settings FOR SELECT
  USING (auth.uid() = patient_user_id);

CREATE POLICY "Patient and Caregiver can update personalization"
  ON public.personalization_settings FOR ALL
  USING (auth.uid() = patient_user_id OR public.is_caregiver_of(patient_user_id));

-- 12. Cultural Content (Open read for all authenticated users)
CREATE POLICY "Anyone can view verified cultural content"
  ON public.cultural_content FOR SELECT
  USING (review_status = 'verified');

-- 13. Consent Records (Strict audit trail)
CREATE POLICY "Subject user views their consent records"
  ON public.consent_records FOR SELECT
  USING (auth.uid() = subject_user_id);

CREATE POLICY "Subject user creates consent records"
  ON public.consent_records FOR INSERT
  WITH CHECK (auth.uid() = subject_user_id);
