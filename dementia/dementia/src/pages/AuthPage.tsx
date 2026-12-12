import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  Heart, 
  UserPlus, 
  AlertCircle, 
  Sparkles,
  Phone,
  Mail,
  Calendar,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { UserRole } from '../types/database';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithCredentials, registerNewPatient } = useAuth();
  const { highContrast, language } = useAccessibility();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('patient');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Patient Registration form state
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState<number | ''>(72);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('as');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Quick preset helper for evaluators
  const handleQuickFill = (user: 'bhaben' | 'areni' | 'tenzin' | 'priya') => {
    setErrorMessage(null);
    if (user === 'priya') {
      setRole('caregiver');
      setLoginIdentifier('priya');
      setLoginPassword('demo123');
    } else {
      setRole('patient');
      setLoginIdentifier(user);
      setLoginPassword('demo123');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setErrorMessage('Please enter both username/email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await loginWithCredentials(loginIdentifier.trim(), loginPassword.trim(), role);
      if (!res.success) {
        setErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
        return;
      }

      if (role === 'caregiver') {
        navigate('/caregiver');
      } else {
        // If the patient has not completed initial assessment, automatically redirect to assessment
        if (res.patient && !res.patient.initial_assessment_completed) {
          navigate('/assessment');
        } else {
          navigate('/patient');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }
    if (!age || Number(age) < 40 || Number(age) > 120) {
      setErrorMessage('Please provide a realistic elder age (40–120).');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('A valid email address is required.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Phone number is required.');
      return;
    }
    if (!username.trim() || username.trim().length < 3) {
      setErrorMessage('Username must be at least 3 characters long.');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMessage('Password must be at least 4 characters long.');
      return;
    }
    if (!emergencyContact.trim()) {
      setErrorMessage('Emergency contact is required for elder safety.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerNewPatient({
        full_name: fullName.trim(),
        age: Number(age),
        gender,
        email: email.trim(),
        phone: phone.trim(),
        username: username.trim(),
        password_plain: password,
        emergency_contact: emergencyContact.trim(),
        preferred_language: preferredLanguage,
      });

      if (!res.success || !res.patient) {
        setErrorMessage(res.error || 'Registration failed. Please check your details.');
        return;
      }

      setSuccessMessage(`Account created! Generated Patient ID: ${res.patient.patient_id}. Redirecting to Initial Cognitive Assessment...`);
      // Per PART 3: Automatically redirect newly registered patient to initial cognitive assessment
      setTimeout(() => {
        navigate('/assessment');
      }, 1500);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-4">
        <BackButton fallbackPath="/" label="Back to Home" />
      </div>

      <div className={`p-8 sm:p-10 rounded-3xl border shadow-card space-y-6 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-white dark:bg-slate-900 border-teal-100 dark:border-slate-800 text-slate-800 dark:text-slate-100'
      }`}>
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-soft">
            <Heart className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-extrabold font-serif text-teal-950 dark:text-white">
            {mode === 'login' ? 'CogniCare Companion Sign In' : 'New Patient Registration'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {mode === 'login'
              ? 'Log in to access your personalized games, memories, and progress.'
              : 'Create a permanent patient account with a unique Patient ID.'}
          </p>
        </div>

        {/* Feedback alerts */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Attention Needed</p>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Success</p>
              <p>{successMessage}</p>
            </div>
          </div>
        )}

        {/* Role Selector Tabs (Only on Login) */}
        {mode === 'login' && (
          <div className="grid grid-cols-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => { setRole('patient'); setErrorMessage(null); }}
              className={`py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                role === 'patient'
                  ? 'bg-teal-600 text-white shadow-soft'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Elder / Patient (ৰোগী)
            </button>
            <button
              type="button"
              onClick={() => { setRole('caregiver'); setErrorMessage(null); }}
              className={`py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                role === 'caregiver'
                  ? 'bg-teal-600 text-white shadow-soft'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Caregiver (যত্নশীল)
            </button>
          </div>
        )}

        {/* ===================== LOGIN FORM ===================== */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {role === 'caregiver' ? 'Caregiver Username or Email' : 'Patient Username or Email'}
              </label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={loginIdentifier}
                  onChange={e => setLoginIdentifier(e.target.value)}
                  placeholder={role === 'caregiver' ? 'priya or priya@example.com' : 'e.g. bhaben or bhaben@example.com'}
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  placeholder="Enter your secure password"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 text-base"
                />
              </div>
            </div>

            {/* Quick Demo Credentials Assistant */}
            <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 text-xs text-teal-950 dark:text-teal-200 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-teal-900 dark:text-teal-300">
                <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>Evaluator One-Click Sign In (Pre-seeded Demo Personas):</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleQuickFill('bhaben')}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 hover:bg-teal-100 dark:hover:bg-slate-700 font-bold text-teal-900 dark:text-teal-200 shadow-xs cursor-pointer text-xs"
                >
                  Bhaben Baruah (Elder, PID-2026-001)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('areni')}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 hover:bg-teal-100 dark:hover:bg-slate-700 font-bold text-teal-900 dark:text-teal-200 shadow-xs cursor-pointer text-xs"
                >
                  Areni Ao (Elder, PID-2026-002)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('tenzin')}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 hover:bg-teal-100 dark:hover:bg-slate-700 font-bold text-teal-900 dark:text-teal-200 shadow-xs cursor-pointer text-xs"
                >
                  Tenzin Norbu (New, Needs Assessment)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/caregiver/auth')}
                  className="px-3 py-1.5 rounded-xl bg-teal-700 text-white hover:bg-teal-800 font-bold shadow-xs cursor-pointer text-xs flex items-center gap-1"
                >
                  Caregiver 3-Field Portal →
                </button>
              </div>
            </div>

            <AccessibleButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              className="w-full"
              icon={<ArrowRight className="w-5 h-5" />}
            >
              {isLoading ? 'Verifying Credentials...' : `Log In as ${role === 'caregiver' ? 'Caregiver' : 'Patient'}`}
            </AccessibleButton>
          </form>
        ) : (
          /* ===================== REGISTRATION FORM ===================== */
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. Dhiren Hazarika"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Age * (Elder 40-120)
                </label>
                <input
                  type="number"
                  min="40"
                  max="120"
                  value={age}
                  onChange={e => setAge(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 74"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Gender *
                </label>
                <select
                  value={gender}
                  onChange={e => setGender(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Regional Language *
                </label>
                <select
                  value={preferredLanguage}
                  onChange={e => setPreferredLanguage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                >
                  <option value="as">Assamese (অসমীয়া)</option>
                  <option value="en">English</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                  <option value="mni">Manipuri (মৈতৈলোন্)</option>
                  <option value="kha">Khasi (Ka Ktien Khasi)</option>
                  <option value="lus">Mizo (Mizo ṭawng)</option>
                  <option value="nag">Nagamese</option>
                  <option value="kok">Kokborok</option>
                  <option value="ne">Nepali (नेपाली)</option>
                  <option value="nyi">Nyishi</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email Address * (Unique)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. patient@example.com"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98640 00000"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Username * (Unique)
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. dhiren74"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Choose a password"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Emergency Contact (Name, Relation & Phone) *
              </label>
              <input
                type="text"
                value={emergencyContact}
                onChange={e => setEmergencyContact(e.target.value)}
                placeholder="e.g. Anjali Hazarika (Daughter): +91 98640 99887"
                required
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
              <p className="font-bold">Automatic Initial Cognitive Assessment:</p>
              <p className="mt-0.5">
                Upon registration, a unique <strong>Patient ID (PID-YYYY-NNNN)</strong> is generated, and you will be immediately routed to the gentle Initial Cognitive Assessment.
              </p>
            </div>

            <AccessibleButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              className="w-full"
              icon={<UserPlus className="w-5 h-5" />}
            >
              {isLoading ? 'Creating Patient Profile...' : 'Complete Registration & Start Assessment'}
            </AccessibleButton>
          </form>
        )}

        {/* Toggle Mode */}
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setErrorMessage(null);
              setSuccessMessage(null);
            }}
            className="text-xs font-bold text-teal-700 hover:text-teal-900 underline cursor-pointer"
          >
            {mode === 'login'
              ? "Don't have a patient account? Register a new patient profile"
              : 'Already have a registered account? Sign in'}
          </button>
        </div>

      </div>
    </div>
  );
};
