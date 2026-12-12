import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  Mail, 
  ArrowRight, 
  UserPlus, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  HeartHandshake,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';

export const CaregiverAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginCaregiverWithPatient } = useAuth();
  const { highContrast } = useAccessibility();

  const [mode, setMode] = useState<'login' | 'register'>('login');

  // 3-Field Login state
  const [caregiverUsername, setCaregiverUsername] = useState('priya');
  const [patientUsername, setPatientUsername] = useState('bhaben');
  const [loginPassword, setLoginPassword] = useState('demo123');

  // Registration state
  const [caregiverName, setCaregiverName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuickFill = () => {
    setCaregiverUsername('priya');
    setPatientUsername('bhaben');
    setLoginPassword('demo123');
    setErrorMessage(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!caregiverUsername.trim()) {
      setErrorMessage('Please enter your Caregiver Username.');
      return;
    }
    if (!patientUsername.trim()) {
      setErrorMessage('Please enter the Patient Username you are authorized to monitor.');
      return;
    }
    if (!loginPassword.trim()) {
      setErrorMessage('Please enter your Password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await loginCaregiverWithPatient(
        caregiverUsername.trim(),
        patientUsername.trim(),
        loginPassword.trim()
      );

      if (!res.success || !res.caregiver) {
        setErrorMessage(res.error || 'Authentication failed. Please verify caregiver and patient credentials.');
        return;
      }

      navigate('/caregiver');
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!caregiverName.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }
    if (!regUsername.trim() || regUsername.trim().length < 3) {
      setErrorMessage('Username must be at least 3 characters.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setErrorMessage('Valid email address is required.');
      return;
    }
    if (!regPassword || regPassword.length < 4) {
      setErrorMessage('Password must be at least 4 characters.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await repo.registerCaregiver({
        caregiver_name: caregiverName.trim(),
        username: regUsername.trim(),
        email: regEmail.trim(),
        password_plain: regPassword,
      });

      if (!res.success || !res.caregiver) {
        setErrorMessage(res.error || 'Caregiver registration failed.');
        return;
      }

      setSuccessMessage(`Caregiver account created! ID: ${res.caregiver.caregiver_id}. You may now log in by specifying the patient username.`);
      setMode('login');
      setCaregiverUsername(res.caregiver.username);
      setPatientUsername('bhaben');
      setLoginPassword(regPassword);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="mb-4">
        <BackButton fallbackPath="/" label="Back to Home" />
      </div>

      <div className={`p-8 sm:p-10 rounded-3xl border shadow-card space-y-6 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-white dark:bg-slate-900 border-teal-100 dark:border-slate-800 text-slate-800 dark:text-slate-100'
      }`}>

        {/* Top badge and patient sign in link */}
        <div className="flex items-center justify-between">
          <Link
            to="/auth"
            className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1.5 transition-colors"
          >
            ← Patient Sign In Portal
          </Link>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
            Caregiver Access Only
          </span>
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-soft">
            <HeartHandshake className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-extrabold font-serif text-slate-900 dark:text-white">
            {mode === 'login' ? 'Caregiver Portal Login' : 'Caregiver Registration'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {mode === 'login'
              ? 'Enter your caregiver credentials and the patient username you are authorized to monitor.'
              : 'Register an authorized caregiver account to monitor assigned patients.'}
          </p>
        </div>

        {/* Alert Feedback */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Error</p>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Success</p>
              <p>{successMessage}</p>
            </div>
          </div>
        )}

        {/* ===================== THREE-FIELD LOGIN FORM ===================== */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Field 1: Caregiver Username */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                1. Caregiver Username
              </label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={caregiverUsername}
                  onChange={e => setCaregiverUsername(e.target.value)}
                  placeholder="e.g. priya"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 text-base"
                />
              </div>
            </div>

            {/* Field 2: Patient Username */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                2. Patient Username
              </label>
              <div className="relative">
                <UserCheck className="w-5 h-5 absolute left-3.5 top-3.5 text-teal-600 dark:text-teal-400" />
                <input
                  type="text"
                  value={patientUsername}
                  onChange={e => setPatientUsername(e.target.value)}
                  placeholder="e.g. bhaben"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 text-base"
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                You will only be granted access to this specific patient's cognitive progress and memories.
              </p>
            </div>

            {/* Field 3: Caregiver Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                3. Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  placeholder="Enter caregiver password"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 text-base"
                />
              </div>
            </div>

            {/* Quick Demo Credentials Assistant */}
            <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 text-xs text-teal-950 dark:text-teal-200 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-teal-900 dark:text-teal-300">
                <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>Quick Fill Demo Credentials:</span>
              </div>
              <button
                type="button"
                onClick={handleQuickFill}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 hover:bg-teal-100 dark:hover:bg-slate-700 font-bold text-teal-900 dark:text-teal-200 shadow-xs cursor-pointer text-xs"
              >
                Caregiver: priya | Patient: bhaben | Password: demo123
              </button>
            </div>

            <AccessibleButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              className="w-full"
              icon={<ArrowRight className="w-5 h-5" />}
            >
              {isLoading ? 'Verifying Caregiver Access...' : 'Sign In to Caregiver Portal'}
            </AccessibleButton>
          </form>
        ) : (
          /* ===================== REGISTRATION FORM ===================== */
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Caregiver Full Name *
              </label>
              <input
                type="text"
                value={caregiverName}
                onChange={e => setCaregiverName(e.target.value)}
                placeholder="e.g. Dr. Priya Sharma"
                required
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Caregiver Username *
                </label>
                <input
                  type="text"
                  value={regUsername}
                  onChange={e => setRegUsername(e.target.value)}
                  placeholder="e.g. priya"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="e.g. priya@hospital.org"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="At least 4 characters"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <strong>Role Isolation Notice:</strong> Caregivers monitor patient progress and manage memory cues. They are strictly isolated from taking assessments or playing cognitive games.
            </div>

            <AccessibleButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              className="w-full"
              icon={<UserPlus className="w-5 h-5" />}
            >
              {isLoading ? 'Creating Caregiver Profile...' : 'Complete Caregiver Registration'}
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
            className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-900 underline cursor-pointer"
          >
            {mode === 'login'
              ? "Don't have a caregiver account? Register here"
              : 'Already have a caregiver account? Sign in'}
          </button>
        </div>

      </div>
    </div>
  );
};
