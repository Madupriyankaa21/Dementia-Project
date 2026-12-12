import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Users, 
  Brain, 
  Clock, 
  FileText, 
  Download, 
  Heart, 
  Plus, 
  Edit3, 
  Trash2, 
  User, 
  LogOut, 
  Layers, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Phone, 
  Calendar,
  Sparkles,
  Award,
  AlertCircle,
  Activity,
  ArrowRight,
  UserCheck,
  Bell,
  Check,
  AlertTriangle,
  MessageSquare
} from 'lucide-react';
import { CaregiverReminderManagement } from '../components/caregiver/CaregiverReminderManagement';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { 
  RegisteredPatient, 
  AssessmentRecord, 
  GameSession, 
  PersonalMemory, 
  RegisteredCaregiver,
  MemoryInteractionRecord,
  MemoryIdentificationAttempt,
  MemoryActivitySummary,
  ExerciseSession,
  ExercisePlan,
  ExerciseSummary,
  ExerciseCategory,
  ExerciseDifficulty,
  ExercisePosture
} from '../types/database';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { generatePatientPDFReport } from '../lib/pdf/reportGenerator';

export const CaregiverPortal: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, monitoredPatient, activePatientId, logout } = useAuth();
  const { highContrast, t } = useAccessibility();

  // Navigation menu tabs (Caregiver Navigation: Dashboard, Reminders, Patient Progress, Download Reports, Manage Patient Memories, Memory Alerts, Exercise Therapy & Plan, My Account, Logout)
  type CaregiverTab = 'dashboard' | 'reminders' | 'progress' | 'download' | 'memories' | 'alerts' | 'account' | 'exercise';
  const [activeTab, setActiveTab] = useState<CaregiverTab>('dashboard');

  // Caregiver and patient state (Isolated to monitored patient or assigned patient switcher)
  const [caregiver, setCaregiver] = useState<RegisteredCaregiver | null>(null);
  const [patient, setPatient] = useState<RegisteredPatient | null>(monitoredPatient);
  const [allPatients, setAllPatients] = useState<RegisteredPatient[]>([]);

  // Monitored patient data
  const [patientAssessments, setPatientAssessments] = useState<AssessmentRecord[]>([]);
  const [patientSessions, setPatientSessions] = useState<GameSession[]>([]);
  const [patientMemories, setPatientMemories] = useState<PersonalMemory[]>([]);
  const [patientInteractions, setPatientInteractions] = useState<MemoryInteractionRecord[]>([]);
  const [memorySummary, setMemorySummary] = useState<MemoryActivitySummary | null>(null);
  const [memoryAttempts, setMemoryAttempts] = useState<MemoryIdentificationAttempt[]>([]);

  // Physical Exercise Therapy telemetry and plan state
  const [exerciseSessions, setExerciseSessions] = useState<ExerciseSession[]>([]);
  const [exerciseSummary, setExerciseSummary] = useState<ExerciseSummary | null>(null);
  const [exercisePlan, setExercisePlan] = useState<ExercisePlan | null>(null);

  // Form fields for editing Exercise Plan
  const [planCategory, setPlanCategory] = useState<ExerciseCategory>('seated');
  const [planDuration, setPlanDuration] = useState<number>(10);
  const [planRepetitions, setPlanRepetitions] = useState<number>(8);
  const [planPosture, setPlanPosture] = useState<ExercisePosture>('seated');
  const [planDifficulty, setPlanDifficulty] = useState<ExerciseDifficulty>('beginner');
  const [planRestInterval, setPlanRestInterval] = useState<number>(30);
  const [planNotes, setPlanNotes] = useState<string>('');
  const [planSaveStatus, setPlanSaveStatus] = useState<string | null>(null);

  // Alert review & note editing state
  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);
  const [alertNoteText, setAlertNoteText] = useState<string>('');

  // Memory management modal state
  const [showMemoryModal, setShowMemoryModal] = useState<boolean>(false);
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [formPatientUsername, setFormPatientUsername] = useState<string>('');
  const [memName, setMemName] = useState<string>('');
  const [memRel, setMemRel] = useState<string>('Daughter');
  const [memStory, setMemStory] = useState<string>('');
  const [memHint1, setMemHint1] = useState<string>('');
  const [memHint2, setMemHint2] = useState<string>('');
  const [memHint3, setMemHint3] = useState<string>('');
  const [memAdditionalHint, setMemAdditionalHint] = useState<string>('');
  const [memImage, setMemImage] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const caregiverId = currentUser?.id || 'CG-2026-001';
  const caregiverDisplayName = caregiver?.caregiver_name || currentUser?.display_name || 'Dr. Priya Sharma';

  // Helper to load complete patient telemetry
  const loadPatientData = async (targetPatient: RegisteredPatient) => {
    const [asmts, sess, mems, inters, summary, attempts, exSess, exSum, exPl] = await Promise.all([
      repo.getPatientAssessments(targetPatient.patient_id),
      repo.getPatientSessions(targetPatient.user_id),
      repo.getPersonalMemories(targetPatient.patient_id),
      repo.getMemoryInteractions(targetPatient.patient_id),
      repo.getMemoryActivitySummary(targetPatient.patient_id),
      repo.getMemoryIdentificationAttempts(targetPatient.patient_id),
      repo.getExerciseSessions(targetPatient.patient_id),
      repo.getExerciseSummary(targetPatient.patient_id),
      repo.getExercisePlan(targetPatient.patient_id),
    ]);
    setPatientAssessments(asmts);
    setPatientSessions(sess);
    setPatientMemories(mems);
    setPatientInteractions(inters);
    setMemorySummary(summary);
    setMemoryAttempts(attempts);
    setExerciseSessions(exSess);
    setExerciseSummary(exSum);
    setExercisePlan(exPl);
    if (exPl) {
      setPlanCategory(exPl.preferred_category);
      setPlanDuration(exPl.target_duration_minutes);
      setPlanRepetitions(exPl.target_repetitions);
      setPlanPosture(exPl.posture_mode || exPl.preferred_posture || 'seated');
      setPlanDifficulty(exPl.difficulty || exPl.difficulty_level || 'beginner');
      setPlanRestInterval(exPl.rest_interval_seconds);
      setPlanNotes(exPl.clinical_notes || '');
    }
    setFormPatientUsername(targetPatient.username);
  };

  // Sync tab with URL query parameter (?tab=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'exercise' || tabParam === 'memories' || tabParam === 'reminders' || tabParam === 'progress' || tabParam === 'download' || tabParam === 'alerts' || tabParam === 'account') {
      setActiveTab(tabParam as CaregiverTab);
    }
  }, [location.search]);

  // Load Caregiver data and initial patient
  useEffect(() => {
    const loadCaregiverData = async () => {
      const [cg, pats] = await Promise.all([
        repo.getCaregiver(caregiverId),
        repo.getRegisteredPatients(),
      ]);
      setCaregiver(cg);
      setAllPatients(pats);

      let targetPatient = monitoredPatient;
      if (!targetPatient) {
        targetPatient = await repo.getRegisteredPatient(activePatientId);
      }
      if (!targetPatient) {
        targetPatient = pats[0] || null;
      }
      setPatient(targetPatient);

      if (targetPatient) {
        await loadPatientData(targetPatient);
      }
    };
    loadCaregiverData();
  }, [caregiverId, monitoredPatient, activePatientId]);

  // Handle switching patient
  const handleSelectPatient = async (patientId: string) => {
    const found = allPatients.find(p => p.patient_id === patientId);
    if (found) {
      setPatient(found);
      await loadPatientData(found);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/caregiver/auth');
  };

  const handleDownloadPDF = () => {
    if (!patient) return;
    generatePatientPDFReport({
      patient: patient,
      caregiverName: caregiverDisplayName,
      assessments: patientAssessments,
      sessions: patientSessions,
    });
  };

  // Memory file uploader
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMemImage(reader.result as string);
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenAddMemory = () => {
    setEditingMemoryId(null);
    setFormPatientUsername(patient?.username || '');
    setMemName('');
    setMemRel('Daughter');
    setMemStory('');
    setMemHint1('');
    setMemHint2('');
    setMemHint3('');
    setMemAdditionalHint('');
    setMemImage('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80');
    setShowMemoryModal(true);
  };

  const handleOpenEditMemory = (mem: PersonalMemory) => {
    setEditingMemoryId(mem.memory_id);
    const pat = allPatients.find(p => p.patient_id === mem.patient_id) || patient;
    setFormPatientUsername(pat?.username || '');
    setMemName(mem.person_name);
    setMemRel(mem.relationship);
    setMemStory(mem.personal_story);
    setMemHint1(mem.hint_1);
    setMemHint2(mem.hint_2);
    setMemHint3(mem.hint_3);
    setMemAdditionalHint(mem.additional_hints?.[0] || '');
    setMemImage(mem.image_path);
    setShowMemoryModal(true);
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memName.trim() || !memStory.trim()) return;

    // Resolve target patient from formPatientUsername or current patient
    const targetPatient = allPatients.find(p => p.username.toLowerCase() === formPatientUsername.trim().toLowerCase()) || patient;
    if (!targetPatient) return;

    if (editingMemoryId) {
      await repo.updatePersonalMemory(editingMemoryId, {
        person_name: memName.trim(),
        relationship: memRel.trim(),
        personal_story: memStory.trim(),
        hint_1: memHint1.trim() || 'This person is someone special in your family.',
        hint_2: memHint2.trim() || `They love spending time with you.`,
        hint_3: memHint3.trim() || `This is your ${memRel}, ${memName}.`,
        additional_hints: memAdditionalHint.trim() ? [memAdditionalHint.trim()] : [],
        image_path: memImage,
      });
    } else {
      await repo.createPersonalMemory({
        patient_id: targetPatient.patient_id,
        person_name: memName.trim(),
        relationship: memRel.trim(),
        personal_story: memStory.trim(),
        hint_1: memHint1.trim() || 'This person is someone special in your family.',
        hint_2: memHint2.trim() || `They love spending time with you.`,
        hint_3: memHint3.trim() || `This is your ${memRel}, ${memName}.`,
        additional_hints: memAdditionalHint.trim() ? [memAdditionalHint.trim()] : [],
        image_path: memImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
      });
    }

    setShowMemoryModal(false);
    if (patient) {
      await loadPatientData(patient);
    }
  };

  const handleDeleteMemory = async (memoryId: string) => {
    if (window.confirm('Delete this family photograph memory card? It will be removed from the patient view.')) {
      await repo.deletePersonalMemory(memoryId);
      if (patient) {
        await loadPatientData(patient);
      }
    }
  };

  const handleReviewAlert = async (attemptId: string, notes?: string) => {
    await repo.updateMemoryAttemptReview(attemptId, 'reviewed', notes);
    if (patient) {
      const [updatedSummary, updatedAttempts] = await Promise.all([
        repo.getMemoryActivitySummary(patient.patient_id),
        repo.getMemoryIdentificationAttempts(patient.patient_id),
      ]);
      setMemorySummary(updatedSummary);
      setMemoryAttempts(updatedAttempts);
    }
    setEditingAlertId(null);
  };

  const handleSaveExercisePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;
    const updatedPlan: ExercisePlan = {
      plan_id: exercisePlan?.plan_id || `PLAN-${Date.now()}`,
      patient_id: patient.patient_id,
      caregiver_id: caregiverId,
      preferred_category: planCategory,
      target_duration_minutes: Number(planDuration),
      target_repetitions: Number(planRepetitions),
      posture_mode: planPosture,
      difficulty: planDifficulty,
      rest_interval_seconds: Number(planRestInterval),
      clinical_notes: planNotes,
      is_active: true,
      last_updated: new Date().toISOString(),
    };
    await repo.saveExercisePlan(updatedPlan);
    setExercisePlan(updatedPlan);
    setPlanSaveStatus(`Exercise Therapy Plan successfully updated for ${patient.full_name}.`);
    setTimeout(() => setPlanSaveStatus(null), 4000);
  };

  const latestAssessment = patientAssessments[0] || null;
  const initialAssessment = patientAssessments[patientAssessments.length - 1] || null;

  // Longitudinal assessment trend chart data
  const assessmentChartData = [...patientAssessments].reverse().map((a, idx) => ({
    name: `Attempt ${idx + 1} (${new Date(a.assessment_date).toLocaleDateString([], { month: 'short', day: 'numeric' })})`,
    overall: a.percentage,
    memory: a.memory_score,
    attention: a.attention_score,
    recognition: a.recognition_score,
  }));

  // Game completion & accuracy averages
  const totalSessions = patientSessions.length;
  const avgAccuracy = totalSessions > 0
    ? Math.round(patientSessions.reduce((acc, s) => acc + (s.correct_answers / (s.questions_attempted || 1)), 0) / totalSessions * 100)
    : 85;
  const avgCompletion = totalSessions > 0
    ? Math.round(patientSessions.reduce((acc, s) => acc + (s.completion_rate || 100), 0) / totalSessions)
    : 100;
  const avgResponseTimeSec = totalSessions > 0
    ? (patientSessions.reduce((acc, s) => acc + (s.average_response_time_ms || 3200), 0) / totalSessions / 1000).toFixed(1)
    : '3.2';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top back button */}
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/" label="Back to Home" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
          CogniCare Clinical Portal · DPDP Act 2023 Compliant
        </span>
      </div>

      {/* Top Header Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/20 text-teal-200 border border-teal-400/30">
              Caregiver Portal · ID: {caregiver?.caregiver_id || 'CG-2026-001'}
            </span>
            <span className="text-xs text-teal-200 font-medium hidden sm:inline">
              Read-Only Clinical Telemetry & Memory Assistance
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif">
            Welcome, {caregiverDisplayName}
          </h1>

          <p className="text-sm text-teal-100/90 font-light max-w-2xl">
            Authorized clinical monitoring for your designated patient. Review cognitive progress, download clinical PDF reports, and curate memory assistance photographs.
          </p>
        </div>

        {/* Monitored Patient Pill & Switcher (Strict Patient Isolation) */}
        {patient && (
          <div className="p-4 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md text-left md:text-right space-y-2">
            <div>
              <span className="text-xs uppercase tracking-wider text-teal-300 font-bold flex items-center gap-1 md:justify-end">
                <UserCheck className="w-3.5 h-3.5" /> Monitored Patient
              </span>
              <p className="text-lg font-bold text-white">{patient.full_name}</p>
              <p className="text-xs font-mono text-teal-200">{patient.patient_id} · @{patient.username}</p>
            </div>
            {allPatients.length > 1 && (
              <div className="flex items-center gap-1.5 md:justify-end pt-1 border-t border-white/10">
                <label htmlFor="top-patient-select" className="text-[11px] text-teal-200 font-medium">Switch Patient:</label>
                <select
                  id="top-patient-select"
                  value={patient.patient_id}
                  onChange={e => handleSelectPatient(e.target.value)}
                  className="bg-teal-950/80 text-white border border-teal-500/40 rounded-lg px-2 py-1 text-xs font-semibold focus:ring-2 focus:ring-teal-400 focus:outline-none cursor-pointer"
                >
                  {allPatients.map(p => (
                    <option key={p.patient_id} value={p.patient_id} className="bg-slate-900 text-white">
                      {p.full_name} (@{p.username})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===================== CAREGIVER NAVIGATION (Part 10) ===================== */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
        {[
          { id: 'dashboard', label: 'Caregiver Dashboard', icon: <Users className="w-4 h-4" /> },
          { id: 'reminders', label: 'Manage Reminders & Routine', icon: <Bell className="w-4 h-4" /> },
          { id: 'progress', label: 'Patient Progress', icon: <TrendingUp className="w-4 h-4" /> },
          { id: 'download', label: 'Download Reports', icon: <Download className="w-4 h-4" /> },
          { id: 'memories', label: 'Manage Memories', icon: <Heart className="w-4 h-4" /> },
          { 
            id: 'alerts', 
            label: 'Memory Alerts', 
            icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
            badge: memoryAttempts.filter(a => !a.is_correct && a.notification_status !== 'reviewed').length
          },
          { id: 'exercise', label: 'Exercise Therapy & Plan', icon: <Activity className="w-4 h-4 text-emerald-500" /> },
          { id: 'account', label: 'My Account', icon: <ShieldCheck className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as CaregiverTab)}
            className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-teal-700 text-white shadow-soft dark:bg-teal-600'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && tab.badge > 0 ? (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white animate-pulse">
                {tab.badge}
              </span>
            ) : null}
          </button>
        ))}

        <button
          onClick={handleLogout}
          className="py-3 px-4 rounded-xl text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer flex items-center gap-1.5 font-bold"
          title="Sign out of caregiver portal"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      {/* ===================== TAB 1: CAREGIVER DASHBOARD ===================== */}
      {activeTab === 'dashboard' && patient && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Key Metric Stats Grid for Monitored Patient */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Designated Patient</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-2 truncate">{patient.full_name}</p>
              <span className="text-xs text-teal-700 dark:text-teal-400 font-mono font-bold">{patient.patient_id}</span>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Latest Cognitive Score</span>
              <p className="text-4xl font-extrabold text-teal-700 dark:text-teal-400 mt-2">
                {latestAssessment ? `${latestAssessment.percentage}%` : 'N/A'}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {latestAssessment ? `Evaluated ${new Date(latestAssessment.assessment_date).toLocaleDateString()}` : 'Initial assessment pending'}
              </span>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Game Play Sessions</span>
              <p className="text-4xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">{totalSessions}</p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Avg Accuracy: {avgAccuracy}% · {avgCompletion}% Completion
              </span>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Curated Memory Cards</span>
              <p className="text-4xl font-extrabold text-rose-600 dark:text-rose-400 mt-2">{patientMemories.length}</p>
              <span className="text-xs text-slate-500 dark:text-slate-400">Personalized with 3-step hints</span>
            </div>
          </div>

          {/* Monitored Patient Profile Overview Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Patient Profile & Contact
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif mt-1">
                  {patient.full_name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Patient ID: {patient.patient_id} · Registered Username: @{patient.username}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <AccessibleButton
                  variant="primary"
                  size="md"
                  onClick={() => setActiveTab('progress')}
                  icon={<TrendingUp className="w-4 h-4" />}
                >
                  View Full Progress
                </AccessibleButton>
                <AccessibleButton
                  variant="outline"
                  size="md"
                  onClick={handleDownloadPDF}
                  icon={<Download className="w-4 h-4" />}
                >
                  Download PDF
                </AccessibleButton>
                <AccessibleButton
                  variant="outline"
                  size="md"
                  onClick={() => setActiveTab('reminders')}
                  icon={<Bell className="w-4 h-4 text-teal-600" />}
                >
                  Manage Routine
                </AccessibleButton>
                <AccessibleButton
                  variant="outline"
                  size="md"
                  onClick={() => setActiveTab('memories')}
                  icon={<Heart className="w-4 h-4 text-rose-600" />}
                >
                  Manage Memories
                </AccessibleButton>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Age & Gender</p>
                <p className="font-bold text-slate-800 dark:text-slate-100 mt-1">{patient.age} years · {patient.gender}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Contact Phone</p>
                <p className="font-bold text-slate-800 dark:text-slate-100 mt-1">{patient.phone}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Emergency Contact</p>
                <p className="font-bold text-slate-800 dark:text-slate-100 mt-1 truncate">{patient.emergency_contact}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Assessment Status</p>
                <p className="font-bold mt-1 text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {patient.initial_assessment_completed ? 'Initial Completed' : 'Pending'}
                </p>
              </div>
            </div>

            {/* Cognitive Category Preview */}
            {latestAssessment && (
              <div className="pt-2">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">
                  Latest Category Performance Overview
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { name: 'Memory', score: latestAssessment.memory_score, icon: '🧠' },
                    { name: 'Attention', score: latestAssessment.attention_score, icon: '👁️' },
                    { name: 'Recognition', score: latestAssessment.recognition_score, icon: '☕' },
                    { name: 'Problem-Solving', score: latestAssessment.problem_solving_score, icon: '⏰' },
                    { name: 'Logical Thinking', score: latestAssessment.logical_thinking_score, icon: '🔄' },
                  ].map(cat => (
                    <div key={cat.name} className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800 text-center">
                      <span className="text-xl">{cat.icon}</span>
                      <p className="text-xs font-bold text-teal-900 dark:text-teal-300 uppercase tracking-wider mt-1">{cat.name}</p>
                      <p className="text-2xl font-extrabold text-teal-950 dark:text-teal-100 mt-1">{cat.score}%</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ===================== TAB 2: PATIENT PROGRESS REPORTS (Part 10: Patient Progress) ===================== */}
      {activeTab === 'progress' && patient && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Header Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400">
                Longitudinal Telemetry & Progress
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif mt-1">
                {patient.full_name}'s Clinical Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Patient ID: {patient.patient_id} · Baseline vs. Current Cognitive Evolution
              </p>
            </div>

            <AccessibleButton
              variant="primary"
              size="md"
              onClick={handleDownloadPDF}
              icon={<Download className="w-4 h-4" />}
            >
              Download PDF Report
            </AccessibleButton>
          </div>

          {/* Assessment Telemetry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Latest Assessment Score</span>
              <p className="text-4xl font-extrabold text-teal-800 dark:text-teal-300 mt-2">
                {latestAssessment ? `${latestAssessment.percentage}%` : 'N/A'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {latestAssessment ? `${latestAssessment.total_score}/10 on ${new Date(latestAssessment.assessment_date).toLocaleDateString()}` : 'No assessment records available.'}
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Initial Assessment Score</span>
              <p className="text-4xl font-extrabold text-slate-700 dark:text-slate-300 mt-2">
                {initialAssessment ? `${initialAssessment.percentage}%` : 'N/A'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Baseline evaluation score</p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Game Playing Telemetry</span>
              <p className="text-4xl font-extrabold text-amber-700 dark:text-amber-400 mt-2">{avgAccuracy}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Avg Response: {avgResponseTimeSec}s · {totalSessions} total sessions
              </p>
            </div>
          </div>

          {/* Category-Wise Performance */}
          {latestAssessment && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
              <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                Category-Wise Cognitive Breakdown
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { name: 'Memory', score: latestAssessment.memory_score, icon: '🧠' },
                  { name: 'Attention', score: latestAssessment.attention_score, icon: '👁️' },
                  { name: 'Recognition', score: latestAssessment.recognition_score, icon: '☕' },
                  { name: 'Problem-Solving', score: latestAssessment.problem_solving_score, icon: '⏰' },
                  { name: 'Logical Thinking', score: latestAssessment.logical_thinking_score, icon: '🔄' },
                ].map(cat => (
                  <div key={cat.name} className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800 text-center">
                    <span className="text-xl">{cat.icon}</span>
                    <p className="text-xs font-bold text-teal-900 dark:text-teal-300 uppercase tracking-wider mt-1">{cat.name}</p>
                    <p className="text-2xl font-extrabold text-teal-950 dark:text-teal-100 mt-1">{cat.score}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Longitudinal Trend Chart */}
          {assessmentChartData.length > 0 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
              <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
                Longitudinal Assessment Score Trends
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={assessmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} unit="%" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="overall" name="Overall %" stroke="#0f766e" strokeWidth={3} dot={{ r: 5 }} />
                    <Line type="monotone" dataKey="memory" name="Memory" stroke="#f59e0b" strokeWidth={2} />
                    <Line type="monotone" dataKey="attention" name="Attention" stroke="#8b5cf6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Game History Telemetry Table */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
            <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
              Game Playing History & Telemetry (Read-Only)
            </h3>

            {patientSessions.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 font-bold uppercase text-xs border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Cognitive Game</th>
                      <th className="px-4 py-3">Accuracy</th>
                      <th className="px-4 py-3">Completion</th>
                      <th className="px-4 py-3">Response Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-slate-800 dark:text-slate-200">
                    {patientSessions.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                        <td className="px-4 py-3">{new Date(s.started_at).toLocaleDateString()}</td>
                        <td className="px-4 py-3 font-medium capitalize">{s.game_id.replace('-', ' ')}</td>
                        <td className="px-4 py-3 font-bold text-teal-800 dark:text-teal-400">
                          {Math.round((s.correct_answers / (s.questions_attempted || 1)) * 100)}%
                        </td>
                        <td className="px-4 py-3">{s.completion_rate}%</td>
                        <td className="px-4 py-3 font-mono">{((s.average_response_time_ms || 3200) / 1000).toFixed(1)}s</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 italic">No game session records logged yet for this patient.</p>
            )}
          </div>

        </div>
      )}

      {/* ===================== TAB 3: DOWNLOAD REPORTS (PDF) ===================== */}
      {activeTab === 'download' && patient && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft max-w-2xl mx-auto text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 flex items-center justify-center mx-auto shadow-inner">
              <Download className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
                Download Patient Clinical Progress PDF
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Generates a verified, standalone CogniCare clinical report for <strong>{patient.full_name}</strong> ({patient.patient_id}).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-xs text-left text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-bold text-slate-800 dark:text-slate-100">Report Inclusions:</p>
              <ul className="list-disc pl-5 space-y-0.5">
                <li>Header: CogniCare Dementia Care Initiative (SIH26003)</li>
                <li>Patient Metadata: {patient.full_name} · Age {patient.age} ({patient.gender})</li>
                <li>Caregiver Attestation: {caregiverDisplayName} ({caregiverId})</li>
                <li>Assessment History & Category Breakdown (Memory, Attention, Recognition, Problem-Solving, Logic)</li>
                <li>Cognitive Game Telemetry (Accuracy, Completion Rate, Average Response Times)</li>
                <li>Confidential Medical Informatics Notice under DPDP Act 2023</li>
              </ul>
            </div>

            <AccessibleButton
              variant="primary"
              size="xl"
              onClick={handleDownloadPDF}
              icon={<Download className="w-6 h-6" />}
              className="w-full"
            >
              Generate & Download {patient.full_name}'s PDF Report
            </AccessibleButton>
          </div>
        </div>
      )}

      {/* ===================== TAB 4: MANAGE MEMORIES & ROUTINE ===================== */}
      {activeTab === 'memories' && patient && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Patient Selector Switcher Banner (Requirement 7) */}
          <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Active Monitored Patient
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {patient.full_name} <span className="font-normal text-xs text-slate-500 font-mono">(@{patient.username})</span>
                </h3>
              </div>
            </div>

            {allPatients.length > 1 && (
              <div className="flex items-center gap-2">
                <label htmlFor="mem-patient-selector" className="text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  Switch Patient:
                </label>
                <select
                  id="mem-patient-selector"
                  value={patient.patient_id}
                  onChange={e => handleSelectPatient(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-100 shadow-sm focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
                >
                  {allPatients.map(p => (
                    <option key={p.patient_id} value={p.patient_id}>
                      {p.full_name} (@{p.username})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Caregiver Dashboard - Memory Activity Summary (Requirement 7) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Memory Cards
                </span>
                <Heart className="w-5 h-5 text-rose-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
                {memorySummary?.total_cards ?? patientMemories.length}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">Curated with progressive hints</span>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Correct Attempts
                </span>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">
                {memorySummary?.correct_attempts ?? 0}
              </p>
              <span className="text-xs text-emerald-700 dark:text-emerald-400">Recognized accurately</span>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Incorrect Attempts
                </span>
                <AlertCircle className="w-5 h-5 text-rose-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-extrabold text-rose-600 dark:text-rose-400 mt-2">
                {memorySummary?.incorrect_attempts ?? 0}
              </p>
              <span className="text-xs text-rose-600 dark:text-rose-400">Triggered caregiver alerts</span>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Activities
                </span>
                <Activity className="w-5 h-5 text-indigo-500" />
              </div>
              <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
                {memorySummary?.total_activities ?? 0}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">Memory recall questions</span>
            </div>
          </div>

          {/* Recent Memory Identification Alerts Preview (Requirement 7) */}
          {memoryAttempts.filter(a => !a.is_correct).length > 0 && (
            <div className="p-5 sm:p-6 rounded-3xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  <h4 className="font-extrabold text-base text-rose-950 dark:text-rose-200">
                    Recent Memory Identification Alerts ({patient.full_name})
                  </h4>
                </div>
                <button
                  onClick={() => setActiveTab('alerts')}
                  className="text-xs font-bold text-rose-700 dark:text-rose-300 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  View All Alerts <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {memoryAttempts.filter(a => !a.is_correct).slice(0, 2).map(a => (
                  <div key={a.attempt_id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/80 shadow-sm flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      {a.image_path ? (
                        <img src={a.image_path} alt={a.person_name} className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700" />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600">{(a.person_name || 'F').charAt(0)}</div>
                      )}
                      <div>
                        <p className="font-extrabold text-sm text-slate-900 dark:text-white">{a.person_name}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                          Selected: <span className="font-bold text-rose-600 line-through">{a.selected_answer}</span> · Correct: <span className="font-bold text-emerald-600">{a.correct_answer}</span>
                        </p>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(a.attempted_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <div>
                      {a.notification_status === 'reviewed' ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300">
                          Reviewed
                        </span>
                      ) : (
                        <button
                          onClick={() => handleReviewAlert(a.attempt_id)}
                          className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-sm cursor-pointer"
                        >
                          Mark Reviewed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Manage Memories Section & Cards (Requirement 2) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  Caregiver Memory Card Management
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif mt-1">
                  Manage Memories for {patient.full_name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Patient ID: <span className="font-mono font-bold text-teal-800 dark:text-teal-400">{patient.patient_id}</span> · Memories configured here immediately appear in the patient's My Memories section.
                </p>
              </div>

              <AccessibleButton
                variant="primary"
                size="md"
                onClick={handleOpenAddMemory}
                icon={<Plus className="w-4 h-4" />}
                className="bg-rose-600 hover:bg-rose-700 text-white shadow-soft"
              >
                + Add New Memory Card
              </AccessibleButton>
            </div>

            {/* List of existing memory cards */}
            {patientMemories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {patientMemories.map(mem => (
                  <div key={mem.memory_id} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-soft flex flex-col justify-between space-y-4">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                      <img src={mem.image_path} alt={mem.person_name} className="w-full h-full object-cover" />
                      <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-black/60 text-white backdrop-blur-sm">
                        {mem.relationship}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">{mem.person_name}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{mem.personal_story}</p>
                      
                      <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 mt-2 space-y-0.5">
                        <p><strong>Hint 1:</strong> {mem.hint_1}</p>
                        <p><strong>Hint 2:</strong> {mem.hint_2}</p>
                        <p><strong>Hint 3:</strong> {mem.hint_3}</p>
                        {mem.additional_hints?.[0] && (
                          <p><strong>Additional:</strong> {mem.additional_hints[0]}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                      <button
                        onClick={() => handleOpenEditMemory(mem)}
                        className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Card
                      </button>
                      <button
                        onClick={() => handleDeleteMemory(mem.memory_id)}
                        className="py-2 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-400 text-xs font-bold cursor-pointer transition-colors"
                        title="Delete Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 space-y-3">
                <Heart className="w-10 h-10 text-rose-400 mx-auto" />
                <p>No memory cards configured yet for {patient.full_name}.</p>
                <AccessibleButton
                  variant="primary"
                  size="md"
                  onClick={handleOpenAddMemory}
                  icon={<Plus className="w-4 h-4" />}
                >
                  Create First Memory Card
                </AccessibleButton>
              </div>
            )}

            {/* Real-Time Patient Memory Interaction Telemetry Table */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                    AI Memory Assistant Interaction Telemetry ({patient.full_name})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Live telemetry from SQLite table <code>Memory_Interactions</code>: Stage progression, hints requested, and answers given.
                  </p>
                </div>
              </div>

              {patientInteractions.length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 font-bold uppercase border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="px-4 py-3">Timestamp</th>
                        <th className="px-4 py-3">Memory Card</th>
                        <th className="px-4 py-3">Stage Reached</th>
                        <th className="px-4 py-3">Hints Viewed</th>
                        <th className="px-4 py-3">Patient Response</th>
                        <th className="px-4 py-3">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-slate-800 dark:text-slate-200">
                      {patientInteractions.map(pi => (
                        <tr key={pi.interaction_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                          <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {new Date(pi.interaction_date).toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5 font-bold text-slate-800 dark:text-slate-100">
                            {pi.person_name || pi.memory_id}
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300">
                              Stage {pi.question_stage}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                            {pi.hints_viewed} hint(s)
                          </td>
                          <td className="px-4 py-2.5 text-slate-900 dark:text-slate-100 font-medium">
                            {pi.patient_answer || '—'}
                          </td>
                          <td className="px-4 py-2.5">
                            {pi.answer_revealed ? (
                              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                                Revealed
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                                Remembered
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic p-3 bg-slate-50 dark:bg-slate-700/30 rounded-xl">
                  No memory interaction telemetry recorded yet for this patient.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB: MEMORY IDENTIFICATION ALERTS (Requirement 4) ===================== */}
      {activeTab === 'alerts' && patient && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Caregiver Alert Management · SQLite Notifications
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif mt-1">
                  Memory Identification Alerts
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Review incorrect family relationship choices made by <strong className="text-slate-800 dark:text-slate-200">{patient.full_name}</strong> (@{patient.username}).
                </p>
              </div>

              {allPatients.length > 1 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="alerts-patient-select" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Filter by Patient:
                  </label>
                  <select
                    id="alerts-patient-select"
                    value={patient.patient_id}
                    onChange={e => handleSelectPatient(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-sm"
                  >
                    {allPatients.map(p => (
                      <option key={p.patient_id} value={p.patient_id}>
                        {p.full_name} ({p.patient_id})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Alert List */}
            {memoryAttempts.filter(a => !a.is_correct).length > 0 ? (
              <div className="space-y-4">
                {memoryAttempts.filter(a => !a.is_correct).map(attempt => {
                  const isEditingNotes = editingAlertId === attempt.attempt_id;
                  return (
                    <div 
                      key={attempt.attempt_id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-soft space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          {attempt.image_path ? (
                            <img 
                              src={attempt.image_path} 
                              alt={attempt.person_name} 
                              className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm flex-shrink-0"
                            />
                          ) : (
                            <div className="w-20 h-20 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 flex items-center justify-center font-bold text-xl text-rose-700">
                              {(attempt.person_name || 'F').charAt(0)}
                            </div>
                          )}

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">
                                {attempt.person_name}
                              </h4>
                              {attempt.notification_status === 'reviewed' ? (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 flex items-center gap-1">
                                  <Check className="w-3 h-3" /> Reviewed
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 flex items-center gap-1">
                                  <AlertCircle className="w-3 h-3" /> Needs Attention
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              <strong>Question Asked:</strong> {attempt.question}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                              <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 font-semibold">
                                Selected: <strong className="line-through">{attempt.selected_answer}</strong> (Incorrect)
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-semibold">
                                Correct: <strong>{attempt.correct_answer}</strong>
                              </span>
                            </div>

                            <p className="text-[11px] text-slate-400 font-mono pt-1">
                              Logged on {new Date(attempt.attempted_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · Patient: @{attempt.patient_username}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row md:flex-col gap-2 min-w-[150px]">
                          {attempt.notification_status !== 'reviewed' ? (
                            <AccessibleButton
                              variant="primary"
                              size="md"
                              onClick={() => handleReviewAlert(attempt.attempt_id, attempt.caregiver_notes)}
                              icon={<CheckCircle2 className="w-4 h-4" />}
                              className="bg-teal-700 hover:bg-teal-800 text-white"
                            >
                              Mark Reviewed
                            </AccessibleButton>
                          ) : (
                            <span className="text-xs text-slate-500 font-medium italic flex items-center gap-1">
                              <Check className="w-3.5 h-3.5 text-emerald-600" /> Reviewed by Caregiver
                            </span>
                          )}

                          <button
                            onClick={() => {
                              if (isEditingNotes) {
                                setEditingAlertId(null);
                              } else {
                                setEditingAlertId(attempt.attempt_id);
                                setAlertNoteText(attempt.caregiver_notes || '');
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {attempt.caregiver_notes ? 'Edit Notes' : 'Add Notes'}
                          </button>
                        </div>
                      </div>

                      {/* Caregiver Notes Section */}
                      {isEditingNotes ? (
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                            Caregiver Observation / Clinical Notes:
                          </label>
                          <textarea
                            value={alertNoteText}
                            onChange={e => setAlertNoteText(e.target.value)}
                            rows={2}
                            placeholder="e.g. Patient confused daughter with mother during evening fatigue; recall improved after verbal cue..."
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setEditingAlertId(null)}
                              className="px-3 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleReviewAlert(attempt.attempt_id, alertNoteText)}
                              className="px-3 py-1 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white shadow-sm"
                            >
                              Save Notes & Mark Reviewed
                            </button>
                          </div>
                        </div>
                      ) : attempt.caregiver_notes ? (
                        <div className="p-3 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900/60 text-xs text-slate-700 dark:text-slate-300">
                          <p className="font-bold text-teal-900 dark:text-teal-200 flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-teal-600" /> Caregiver Notes:
                          </p>
                          <p className="mt-0.5">{attempt.caregiver_notes}</p>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700 space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-slate-800 dark:text-slate-200">No Memory Identification Alerts</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  {patient.full_name} has not triggered any wrong relationship alerts recently, or all past alerts have been reviewed.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== TAB: MANAGE REMINDERS & DAILY ROUTINE ===================== */}
      {activeTab === 'reminders' && patient && (
        <div className="animate-in fade-in space-y-6">
          <CaregiverReminderManagement
            patient={patient}
            caregiverId={caregiverId}
          />
        </div>
      )}

      {/* ===================== TAB: PHYSICAL EXERCISE THERAPY TELEMETRY & PLAN ===================== */}
      {activeTab === 'exercise' && patient && (
        <div className="animate-in fade-in space-y-8">
          {/* Header & Status */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Physical Therapy Telemetry & Custom Care Plan
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">
                Exercise Monitoring for {patient.full_name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Real-time activity logs, completed durations, posture safety parameters, and personalized exercise prescription.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 shadow-xs">
                Posture Mode: {exercisePlan?.posture_mode === 'seated' ? '🪑 Seated Only' : '🚶 Standing / Seated'}
              </span>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Total Sessions</span>
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {exerciseSummary?.totalSessions ?? exerciseSessions.length}
              </p>
              <span className="text-[11px] text-slate-500">Completed therapy runs</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Total Exercise Time</span>
              <p className="text-3xl font-extrabold text-teal-600 dark:text-teal-400 mt-1">
                {exerciseSummary?.totalMinutes ?? 0} <span className="text-lg font-bold">mins</span>
              </p>
              <span className="text-[11px] text-slate-500">Cumulative duration</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Avg Completion Rate</span>
              <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {exerciseSummary?.averageCompletionRate ?? 100}%
              </p>
              <span className="text-[11px] text-slate-500">Routine adherence</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Frequent Activity</span>
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-2 capitalize truncate">
                {exerciseSummary?.mostFrequentCategory || 'Seated Exercises'}
              </p>
              <span className="text-[11px] text-slate-500">Most engaged module</span>
            </div>
          </div>

          {/* Two-Column Layout: Plan Customization & Session History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Column 1: Customize Exercise Plan Form */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-700 pb-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-emerald-600" />
                  Caregiver Exercise Program Configuration
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tailor routines, duration, posture and rest intervals to {patient.full_name}'s mobility level.
                </p>
              </div>

              {planSaveStatus && (
                <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{planSaveStatus}</span>
                </div>
              )}

              <form onSubmit={handleSaveExercisePlan} className="space-y-4">
                {/* Preferred Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    1. Primary Exercise Category
                  </label>
                  <select
                    value={planCategory}
                    onChange={e => setPlanCategory(e.target.value as ExerciseCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="seated">🪑 Seated Exercises (Safest for dementia care)</option>
                    <option value="stretching">🧘 Gentle Stretching (Neck, wrists, shoulders)</option>
                    <option value="walking">🚶 Walking & Safe Marching</option>
                    <option value="balance">⚖️ Balance Activities (Chair-supported only)</option>
                    <option value="sequence">👏 Simple Movement Sequences (Arm & clapping)</option>
                  </select>
                </div>

                {/* Duration & Reps Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      2. Target Duration
                    </label>
                    <select
                      value={planDuration}
                      onChange={e => setPlanDuration(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      <option value={5}>5 Minutes (Gentle intro)</option>
                      <option value={10}>10 Minutes (Standard)</option>
                      <option value={15}>15 Minutes (Extended)</option>
                      <option value={20}>20 Minutes (Active)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      3. Target Repetitions
                    </label>
                    <select
                      value={planRepetitions}
                      onChange={e => setPlanRepetitions(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      <option value={5}>5 Reps (Low effort)</option>
                      <option value={8}>8 Reps (Recommended)</option>
                      <option value={10}>10 Reps</option>
                      <option value={12}>12 Reps</option>
                    </select>
                  </div>
                </div>

                {/* Posture Mode & Difficulty */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      4. Posture Mode
                    </label>
                    <select
                      value={planPosture}
                      onChange={e => setPlanPosture(e.target.value as ExercisePosture)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      <option value="seated">Seated in Armchair (Safe)</option>
                      <option value="standing">Chair-Supported Standing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      5. Difficulty Level
                    </label>
                    <select
                      value={planDifficulty}
                      onChange={e => setPlanDifficulty(e.target.value as ExerciseDifficulty)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      <option value="beginner">Beginner (Slow cadence)</option>
                      <option value="intermediate">Intermediate (Standard)</option>
                      <option value="advanced">Advanced (More sets)</option>
                    </select>
                  </div>
                </div>

                {/* Rest Interval */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    6. Rest Interval Between Sets
                  </label>
                  <select
                    value={planRestInterval}
                    onChange={e => setPlanRestInterval(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                  >
                    <option value={15}>15 Seconds</option>
                    <option value={30}>30 Seconds (Recommended)</option>
                    <option value={45}>45 Seconds (Ample rest)</option>
                    <option value={60}>60 Seconds (Extended rest)</option>
                  </select>
                </div>

                {/* Clinical Instructions / Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    7. Caregiver Clinical Notes & Safety Instructions
                  </label>
                  <textarea
                    value={planNotes}
                    onChange={e => setPlanNotes(e.target.value)}
                    rows={2}
                    placeholder="e.g. Ensure patient keeps feet flat on floor during seated leg lifts. Keep a glass of water nearby."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <AccessibleButton
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 cursor-pointer text-white font-bold"
                >
                  Save & Update Exercise Plan
                </AccessibleButton>
              </form>
            </div>

            {/* Column 2: Completed Sessions History */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      Exercise Telemetry & Session History
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Logged physical exercise activities with repetition completion and avatar guidance.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {exerciseSessions.length} Recorded
                  </span>
                </div>

                {exerciseSessions.length > 0 ? (
                  <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                    {exerciseSessions.map(session => (
                      <div
                        key={session.session_id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-emerald-300 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {session.activity_name}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                              {session.category}
                            </span>
                            <span className="text-xs text-slate-400">
                              ({session.avatar_gender === 'female' ? 'Aita Kamala' : 'Deta Ramesh'})
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            <span>{new Date(session.completed_at).toLocaleString()}</span>
                            <span>·</span>
                            <span>{Math.round(session.duration_seconds / 60)} mins ({session.duration_seconds}s)</span>
                            <span>·</span>
                            <span className="capitalize">{session.posture_mode || session.posture || 'seated'}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-right">
                          {(() => {
                            const cReps = session.completed_reps ?? session.repetitions_completed ?? 0;
                            const tReps = session.target_reps ?? session.target_repetitions ?? 5;
                            const compPercent = Math.round((cReps / Math.max(1, tReps)) * 100);
                            return (
                              <>
                                <div>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                    {cReps} / {tReps} Reps
                                  </p>
                                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                    {compPercent}% Completed
                                  </p>
                                </div>

                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                  cReps >= tReps
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                                }`}>
                                  <Check className="w-4 h-4" />
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                    <Activity className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
                    <p className="font-semibold text-sm">No exercise sessions logged yet for this patient.</p>
                    <p className="text-xs mt-1">Sessions will appear here once {patient.full_name} completes guided avatar exercises.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 5: MY ACCOUNT ===================== */}
      {activeTab === 'account' && (
        <div className="space-y-6 animate-in fade-in max-w-2xl mx-auto">
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-slate-100 dark:border-slate-700">
              <div className="w-16 h-16 rounded-2xl bg-teal-700 text-white flex items-center justify-center text-2xl font-bold">
                {caregiverDisplayName.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{caregiverDisplayName}</h2>
                <p className="text-xs font-mono font-bold text-teal-800 dark:text-teal-400">Caregiver ID: {caregiver?.caregiver_id || 'CG-2026-001'}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Username</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{caregiver?.username || 'priya'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Email Address</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{caregiver?.email || 'priya@example.com'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Authorized Patient</span>
                <span className="font-bold text-teal-800 dark:text-teal-400">{patient?.full_name} ({patient?.patient_id})</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Access Level</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">Authorized Caregiver (Strict Patient Isolation)</span>
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <AccessibleButton
                variant="outline"
                size="md"
                onClick={handleLogout}
                icon={<LogOut className="w-4 h-4" />}
                className="w-full text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                Sign Out of Caregiver Portal
              </AccessibleButton>
            </div>
          </div>
        </div>
      )}

      {/* ===================== CAREGIVER ADD / EDIT MEMORY MODAL ===================== */}
      {showMemoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-xl w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-4xl p-6 sm:p-8 space-y-4 shadow-elderly border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
            <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
              {editingMemoryId ? 'Edit Family Memory Card' : `Add Memory Card for ${patient?.full_name}`}
            </h3>

            <form onSubmit={handleSaveMemory} className="space-y-4">
              {/* Field 1: Patient Username */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  1. Patient Username * (Associate with Patient)
                </label>
                <select
                  value={formPatientUsername}
                  onChange={e => setFormPatientUsername(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {allPatients.map(p => (
                    <option key={p.patient_id} value={p.username}>
                      @{p.username} — {p.full_name} ({p.patient_id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Field 2 & Field 3: Person's Name & Relationship */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    2. Person's Name *
                  </label>
                  <input
                    type="text"
                    value={memName}
                    onChange={e => setMemName(e.target.value)}
                    placeholder="e.g. Priya"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    3. Relationship *
                  </label>
                  <select
                    value={memRel}
                    onChange={e => setMemRel(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    {[
                      'Mother',
                      'Father',
                      'Daughter',
                      'Son',
                      'Grandson',
                      'Granddaughter',
                      'Friend',
                      'Sister',
                      'Brother',
                      'Spouse',
                      'Relative',
                      'Caregiver',
                      'Other'
                    ].map(rel => (
                      <option key={rel} value={rel}>{rel}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Field 4: Upload Family Photograph */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  4. Upload Family Photograph * (Photo or Image URL)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-shrink-0">
                    {memImage && <img src={memImage} alt="Preview" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 space-y-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="block w-full text-xs text-slate-500 dark:text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 dark:file:bg-teal-900 dark:file:text-teal-200"
                    />
                    <input
                      type="url"
                      value={memImage}
                      onChange={e => setMemImage(e.target.value)}
                      placeholder="Or enter image URL"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Field 5: Personal Story / Memory */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  5. Personal Story / Meaningful Memory *
                </label>
                <textarea
                  value={memStory}
                  onChange={e => setMemStory(e.target.value)}
                  rows={2}
                  placeholder="e.g. Priya used to visit her grandmother every Sunday and spend time cooking together..."
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              {/* Progressive Hints 6, 7, 8 & 9 */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 block">
                  Progressive Hints for Patient Recall:
                </span>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-0.5">
                    6. Hint 1 (General Clue)
                  </label>
                  <input
                    type="text"
                    value={memHint1}
                    onChange={e => setMemHint1(e.target.value)}
                    placeholder="e.g. This person is someone very close to you."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-0.5">
                    7. Hint 2 (Closer Family Clue)
                  </label>
                  <input
                    type="text"
                    value={memHint2}
                    onChange={e => setMemHint2(e.target.value)}
                    placeholder="e.g. This person is part of your family."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-0.5">
                    8. Hint 3 (Direct Identity Clue)
                  </label>
                  <input
                    type="text"
                    value={memHint3}
                    onChange={e => setMemHint3(e.target.value)}
                    placeholder="e.g. This person is your daughter."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-0.5">
                    9. Additional Hint (Optional)
                  </label>
                  <input
                    type="text"
                    value={memAdditionalHint}
                    onChange={e => setMemAdditionalHint(e.target.value)}
                    placeholder="e.g. She visits you every Sunday morning."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <AccessibleButton type="submit" variant="primary" size="md" className="flex-1 bg-rose-600 hover:bg-rose-700">
                  {editingMemoryId ? 'Update Memory Card' : 'Save Memory Card'}
                </AccessibleButton>
                <AccessibleButton type="button" variant="outline" size="md" onClick={() => setShowMemoryModal(false)} className="flex-1">
                  Cancel
                </AccessibleButton>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
