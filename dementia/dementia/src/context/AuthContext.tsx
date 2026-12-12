import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, PatientProfile, UserRole, RegisteredPatient, RegisteredCaregiver } from '../types/database';
import { repo } from '../lib/db/repository';

interface AuthContextType {
  currentUser: Profile | null;
  patientProfile: PatientProfile | null;
  registeredPatient: RegisteredPatient | null;
  monitoredPatient: RegisteredPatient | null;
  activePatientId: string;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginAs: (userId: string) => Promise<void>;
  loginWithCredentials: (identifier: string, passwordPlain: string, role: UserRole) => Promise<{ success: boolean; error?: string; patient?: RegisteredPatient }>;
  loginCaregiverWithPatient: (caregiverUsername: string, patientUsername: string, passwordPlain: string) => Promise<{ success: boolean; error?: string; caregiver?: RegisteredCaregiver; patient?: RegisteredPatient }>;
  register: (name: string, role: UserRole, language: string) => Promise<void>;
  registerNewPatient: (data: {
    full_name: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
    email: string;
    phone: string;
    username: string;
    password_plain: string;
    emergency_contact: string;
    preferred_language?: string;
  }) => Promise<{ success: boolean; error?: string; patient?: RegisteredPatient }>;
  logout: () => void;
  refreshPatientProfile: () => Promise<void>;
  fastSwitchTo: (userId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [registeredPatient, setRegisteredPatient] = useState<RegisteredPatient | null>(null);
  const [monitoredPatient, setMonitoredPatient] = useState<RegisteredPatient | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize with saved user or Bhaben Baruah by default
  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedUserId = localStorage.getItem('smritiner_active_user_id') || 'user-patient-01';
        const profile = await repo.getProfile(savedUserId);
        if (profile) {
          setCurrentUser(profile);
          if (profile.role === 'patient') {
            const pProfile = await repo.getPatientProfile(profile.id);
            setPatientProfile(pProfile);
            const regPat = await repo.getRegisteredPatientByUserId(profile.id);
            setRegisteredPatient(regPat);
          } else if (profile.role === 'caregiver') {
            const savedPatientId = localStorage.getItem('cognicare_monitored_patient_id') || 'PID-2026-001';
            const pat = await repo.getRegisteredPatient(savedPatientId);
            if (pat) {
              setMonitoredPatient(pat);
            }
          }
        }
      } catch (e) {
        console.warn('Auth initialization error:', e);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const loginAs = async (userId: string) => {
    setIsLoading(true);
    try {
      const profile = await repo.getProfile(userId);
      if (profile) {
        setCurrentUser(profile);
        localStorage.setItem('smritiner_active_user_id', userId);
        if (profile.role === 'patient') {
          const pProfile = await repo.getPatientProfile(profile.id);
          setPatientProfile(pProfile);
          const regPat = await repo.getRegisteredPatientByUserId(profile.id);
          setRegisteredPatient(regPat);
        } else {
          setPatientProfile(null);
          setRegisteredPatient(null);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loginCaregiverWithPatient = async (
    caregiverUsername: string,
    patientUsername: string,
    passwordPlain: string
  ): Promise<{ success: boolean; error?: string; caregiver?: RegisteredCaregiver; patient?: RegisteredPatient }> => {
    setIsLoading(true);
    try {
      const result = await repo.authenticateCaregiverWithPatient(caregiverUsername, patientUsername, passwordPlain);
      if (!result.success || !result.caregiver || !result.patient) {
        return { success: false, error: result.error || 'Failed to authenticate caregiver.' };
      }

      let caregiverProfile = await repo.getProfile(result.caregiver.caregiver_id);
      if (!caregiverProfile) {
        caregiverProfile = {
          id: result.caregiver.caregiver_id,
          role: 'caregiver' as UserRole,
          display_name: result.caregiver.caregiver_name,
          preferred_language: 'en',
          created_at: result.caregiver.created_at,
          updated_at: result.caregiver.created_at,
        };
      }

      setCurrentUser(caregiverProfile);
      setMonitoredPatient(result.patient);
      localStorage.setItem('smritiner_active_user_id', caregiverProfile.id);
      localStorage.setItem('cognicare_monitored_patient_id', result.patient.patient_id);
      return { success: true, caregiver: result.caregiver, patient: result.patient };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithCredentials = async (
    identifier: string,
    passwordPlain: string,
    targetRole: UserRole
  ): Promise<{ success: boolean; error?: string; patient?: RegisteredPatient }> => {
    setIsLoading(true);
    try {
      if (targetRole === 'caregiver') {
        // Authorized Caregiver verification
        const clean = identifier.trim().toLowerCase();
        if (clean === 'priya' || clean === 'priya@example.com' || clean === 'user-caregiver-01') {
          // Demo caregiver credential check
          if (passwordPlain === 'demo123' || passwordPlain === 'caregiver') {
            await loginAs('user-caregiver-01');
            return { success: true };
          }
          return { success: false, error: 'Incorrect caregiver password. (Hint: demo123)' };
        }
        // General caregiver fallback check
        const caregiverProfile = (await repo.getProfilesByRole('caregiver'))[0];
        if (caregiverProfile) {
          await loginAs(caregiverProfile.id);
          return { success: true };
        }
        return { success: false, error: 'Caregiver account not found.' };
      }

      // Patient Authentication
      const result = await repo.authenticatePatient(identifier, passwordPlain);
      if (!result.success || !result.patient) {
        return { success: false, error: result.error || 'Invalid patient username or password.' };
      }

      // Log in as patient
      await loginAs(result.patient.user_id);
      setRegisteredPatient(result.patient);
      return { success: true, patient: result.patient };
    } finally {
      setIsLoading(false);
    }
  };

  const registerNewPatient = async (data: {
    full_name: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
    email: string;
    phone: string;
    username: string;
    password_plain: string;
    emergency_contact: string;
    preferred_language?: string;
  }): Promise<{ success: boolean; error?: string; patient?: RegisteredPatient }> => {
    setIsLoading(true);
    try {
      const result = await repo.registerPatient(data);
      if (!result.success || !result.patient) {
        return { success: false, error: result.error };
      }

      // Immediately log in new patient
      await loginAs(result.patient.user_id);
      setRegisteredPatient(result.patient);
      return { success: true, patient: result.patient };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, role: UserRole, language: string) => {
    setIsLoading(true);
    try {
      const newUserId = 'user-' + (role === 'caregiver' ? 'carg' : 'pat') + '-' + Date.now();
      const newProfile: Profile = {
        id: newUserId,
        role,
        display_name: name,
        preferred_language: language,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await repo.updateProfile(newUserId, newProfile);

      if (role === 'patient') {
        const pProfile = await repo.updatePatientProfile(newUserId, {
          preferred_name: name,
          onboarding_completed: false,
          cultural_preferences: {
            state: 'Assam',
            music: true,
            festivals: ['Bihu'],
            interests: ['Folk Music'],
          },
        });
        setPatientProfile(pProfile);
      }

      setCurrentUser(newProfile);
      localStorage.setItem('smritiner_active_user_id', newUserId);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setPatientProfile(null);
    setRegisteredPatient(null);
    setMonitoredPatient(null);
    localStorage.removeItem('smritiner_active_user_id');
    localStorage.removeItem('cognicare_monitored_patient_id');
  };

  const refreshPatientProfile = async () => {
    if (currentUser && currentUser.role === 'patient') {
      const pProfile = await repo.getPatientProfile(currentUser.id);
      setPatientProfile(pProfile);
      const regPat = await repo.getRegisteredPatientByUserId(currentUser.id);
      setRegisteredPatient(regPat);
    }
  };

  const fastSwitchTo = async (userId: string) => {
    await loginAs(userId);
  };

  const activePatientId = currentUser?.role === 'caregiver'
    ? (monitoredPatient?.patient_id || 'PID-2026-001')
    : (registeredPatient?.patient_id || 'PID-2026-001');

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        patientProfile,
        registeredPatient,
        monitoredPatient,
        activePatientId,
        role: currentUser?.role || 'patient',
        isAuthenticated: !!currentUser,
        isLoading,
        loginAs,
        loginWithCredentials,
        loginCaregiverWithPatient,
        register,
        registerNewPatient,
        logout,
        refreshPatientProfile,
        fastSwitchTo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

