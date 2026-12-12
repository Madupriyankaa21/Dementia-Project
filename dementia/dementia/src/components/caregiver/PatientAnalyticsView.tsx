import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Brain, 
  Clock, 
  TrendingUp, 
  Calendar, 
  Plus, 
  FileText, 
  Sparkles, 
  Sliders, 
  Bell, 
  Heart, 
  Download,
  AlertCircle,
  CheckCircle,
  Lightbulb,
  Shield
} from 'lucide-react';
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

import { Profile, PatientProfile, GameSession, MemoryItem, Reminder, CaregiverNote, PersonalizationSettings } from '../../types/database';
import { PatientAnalyticsSummary } from '../../types/analytics';
import { repo } from '../../lib/db/repository';
import { AccessibleButton } from '../common/AccessibleButton';
import { useAccessibility } from '../../context/AccessibilityContext';
import { formatTextForLanguage } from '../../lib/i18n/formatters';

interface PatientAnalyticsViewProps {
  patientId: string;
  caregiverUserId: string;
  onBack: () => void;
}

export const PatientAnalyticsView: React.FC<PatientAnalyticsViewProps> = ({
  patientId,
  caregiverUserId,
  onBack,
}) => {
  const { highContrast, language } = useAccessibility();

  const [patient, setPatient] = useState<Profile | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [analytics, setAnalytics] = useState<PatientAnalyticsSummary | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notes, setNotes] = useState<CaregiverNote[]>([]);
  const [personalization, setPersonalization] = useState<PersonalizationSettings | null>(null);

  const [activeTab, setActiveTab] = useState<'analytics' | 'memories' | 'reminders' | 'notes' | 'settings'>('analytics');

  // Form states for modals
  const [newNoteText, setNewNoteText] = useState<string>('');
  const [showAddReminderModal, setShowAddReminderModal] = useState<boolean>(false);
  const [newRemTitle, setNewRemTitle] = useState<string>('');
  const [newRemTime, setNewRemTime] = useState<string>('09:00');
  const [newRemRecurrence, setNewRemRecurrence] = useState<'morning' | 'daily' | 'evening'>('morning');

  const [showAddMemoryModal, setShowAddMemoryModal] = useState<boolean>(false);
  const [newMemTitle, setNewMemTitle] = useState<string>('');
  const [newMemRelationship, setNewMemRelationship] = useState<string>('');
  const [newMemDesc, setNewMemDesc] = useState<string>('');
  const [newMemType, setNewMemType] = useState<MemoryItem['item_type']>('person');

  const loadData = async () => {
    const prof = await repo.getProfile(patientId);
    setPatient(prof);

    const pProf = await repo.getPatientProfile(patientId);
    setPatientProfile(pProf);

    const summary = await repo.getPatientAnalyticsSummary(patientId, 14);
    setAnalytics(summary);

    const sess = await repo.getPatientSessions(patientId);
    setSessions(sess);

    const mems = await repo.getPatientMemories(patientId);
    setMemories(mems);

    const rems = await repo.getPatientReminders(patientId);
    setReminders(rems);

    const nts = await repo.getCaregiverNotes(patientId);
    setNotes(nts);

    const pers = await repo.getPersonalization(patientId);
    setPersonalization(pers);
  };

  useEffect(() => {
    loadData();
  }, [patientId]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    await repo.addCaregiverNote(patientId, caregiverUserId, newNoteText.trim());
    setNewNoteText('');
    const updatedNotes = await repo.getCaregiverNotes(patientId);
    setNotes(updatedNotes);
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRemTitle.trim()) return;
    await repo.createReminder({
      patient_user_id: patientId,
      created_by_user_id: caregiverUserId,
      title: newRemTitle.trim(),
      scheduled_at: newRemTime,
      recurrence_rule: newRemRecurrence,
      status: 'active',
    });
    setNewRemTitle('');
    setShowAddReminderModal(false);
    const updatedRems = await repo.getPatientReminders(patientId);
    setReminders(updatedRems);
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemTitle.trim()) return;

    const regPatient = await repo.getRegisteredPatientByUserId(patientId);
    const pid = regPatient ? regPatient.patient_id : (patientId.startsWith('PID-') ? patientId : 'PID-2026-001');

    await repo.createPersonalMemory({
      patient_id: pid,
      person_name: newMemTitle.trim(),
      relationship: newMemRelationship.trim() || 'Family',
      personal_story: newMemDesc.trim() || 'Cherished memory card shared with family.',
      hint_1: 'This person is someone special in your family.',
      hint_2: 'They love spending time with you in peaceful moments.',
      hint_3: `This is your ${newMemRelationship || 'family member'}, ${newMemTitle}.`,
      image_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    });

    setNewMemTitle('');
    setNewMemRelationship('');
    setNewMemDesc('');
    setShowAddMemoryModal(false);
    const updatedMems = await repo.getPatientMemories(patientId);
    setMemories(updatedMems);
  };

  const handleDifficultyOverride = async (gameId: string, level: number) => {
    if (!personalization) return;
    const updatedDiffs = {
      ...personalization.difficulty_preferences,
      [gameId]: level,
    };
    const updated = await repo.updatePersonalization(patientId, {
      difficulty_preferences: updatedDiffs,
      last_adaptation_reason: `Caregiver manual override applied by healthcare team (Level ${level}).`,
    });
    setPersonalization(updated);
  };

  const handlePrintReport = () => {
    window.print();
  };

  if (!patient || !analytics) {
    return (
      <div className="max-w-6xl mx-auto p-12 text-center text-slate-500">
        Loading patient records...
      </div>
    );
  }

  const preferredName = formatTextForLanguage(patientProfile?.preferred_name || patient.display_name, language);
  const state = patientProfile?.cultural_preferences.state || 'Northeast India';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Patients
        </button>

        <div className="flex items-center gap-3">
          <AccessibleButton
            variant="outline"
            size="md"
            onClick={handlePrintReport}
            icon={<Download className="w-4 h-4" />}
          >
            Export Clinical Summary
          </AccessibleButton>
        </div>
      </div>

      {/* Patient Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-3xl bg-teal-600 text-white flex items-center justify-center font-bold text-3xl font-serif shadow-soft">
            {preferredName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif">
                {preferredName}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                {state}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Language: {patient.preferred_language.toUpperCase()} · DOB: {patientProfile?.date_of_birth || 'Not specified'} · Last Active: {analytics.lastActiveDate.split('T')[0]}
            </p>
          </div>
        </div>

        {/* Quick Highlights */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 min-w-[100px]">
            <div className="text-2xl font-black text-teal-900">{analytics.totalSessions}</div>
            <div className="text-xs text-slate-500 font-medium">Total Sessions</div>
          </div>
          <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 min-w-[100px]">
            <div className="text-2xl font-black text-teal-800">{analytics.overallAccuracyRate}%</div>
            <div className="text-xs text-teal-700 font-medium">Avg Accuracy</div>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 min-w-[100px]">
            <div className="text-2xl font-black text-amber-900">{analytics.totalMinutesEngaged}m</div>
            <div className="text-xs text-amber-700 font-medium">Time Engaged</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'analytics', label: 'Cognitive Analytics', icon: <TrendingUp className="w-4 h-4" /> },
          { id: 'memories', label: `Family Album (${memories.length})`, icon: <Heart className="w-4 h-4" /> },
          { id: 'reminders', label: `Routines (${reminders.length})`, icon: <Bell className="w-4 h-4" /> },
          { id: 'notes', label: `Observation Notes (${notes.length})`, icon: <FileText className="w-4 h-4" /> },
          { id: 'settings', label: 'Adaptive Overrides', icon: <Sliders className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-teal-600 text-white shadow-soft'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: COGNITIVE ANALYTICS & CHARTS */}
      {activeTab === 'analytics' && (
        <div className="space-y-8 animate-in fade-in">
          
          {/* Evidence-Linked Clinical Summary Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-50/80 via-white to-amber-50/40 border border-teal-200/80 shadow-soft">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-teal-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-900">
                Evidence-Based Activity Synthesis ({analytics.generatedClinicalSummary.periodDescription})
              </span>
            </div>

            <div className="space-y-3">
              {analytics.generatedClinicalSummary.observations.map((obs, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-slate-800 text-base">
                  <span className="w-2 h-2 rounded-full bg-teal-500 mt-2 flex-shrink-0" />
                  <p className="leading-relaxed">{obs}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-teal-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
              <p>
                <strong>Focus suggestion:</strong> {analytics.generatedClinicalSummary.suggestedFocus}
              </p>
              <p className="italic text-teal-800 font-medium">
                {analytics.generatedClinicalSummary.evidenceText}
              </p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Daily Accuracy & Reaction Time Trend */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900">
                    Accuracy & Response Time Progression
                  </h3>
                  <p className="text-xs text-slate-500">
                    Daily accuracy (%) vs response speed (ms)
                  </p>
                </div>
                <TrendingUp className="w-5 h-5 text-teal-600" />
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.dailyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis yAxisId="left" domain={[0, 100]} stroke="#0d9488" />
                    <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="accuracy" name="Accuracy (%)" stroke="#0d9488" strokeWidth={3} dot={{ r: 5 }} />
                    <Line yAxisId="right" type="monotone" dataKey="avgResponseTimeMs" name="Avg Response Time (ms)" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Performance by Cognitive Category */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900">
                    Category Breakdown & Sessions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Completed sessions and accuracy rates by activity
                  </p>
                </div>
                <Brain className="w-5 h-5 text-teal-600" />
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.categoryBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="categoryLabel" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="accuracyRate" name="Accuracy Rate (%)" fill="#0d9488" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="sessionsCount" name="Completed Sessions" fill="#d97706" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Granular Historical Sessions Table */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
            <h3 className="font-extrabold text-lg text-slate-900">
              Recorded Activity Sessions Log
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Date & Time</th>
                    <th className="p-3">Activity</th>
                    <th className="p-3">Level</th>
                    <th className="p-3">Score</th>
                    <th className="p-3">Accuracy</th>
                    <th className="p-3">Hints</th>
                    <th className="p-3">Avg Resp</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {sessions.slice(0, 10).map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/60">
                      <td className="p-3">{new Date(s.started_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                      <td className="p-3 font-bold text-teal-900 capitalize">{s.game_id.replace('-', ' ')}</td>
                      <td className="p-3">Lvl {s.difficulty_end}</td>
                      <td className="p-3">{s.correct_answers}/{s.questions_attempted}</td>
                      <td className="p-3 font-bold text-emerald-700">{s.completion_rate}%</td>
                      <td className="p-3">{s.hints_used}</td>
                      <td className="p-3">{s.average_response_time_ms}ms</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          {s.sync_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: FAMILY MEMORY MANAGER */}
      {activeTab === 'memories' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Authorized Family Memory Companion
              </h2>
              <p className="text-sm text-slate-500">
                Manage personal photographs, names, and heritage cards for {preferredName}.
              </p>
            </div>
            <AccessibleButton
              variant="primary"
              size="md"
              onClick={() => setShowAddMemoryModal(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Memory Card
            </AccessibleButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map(mem => (
              <div key={mem.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-3">
                <div className="flex items-start justify-between">
                  <span className="text-4xl">📸</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                    {mem.item_type}
                  </span>
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900">{formatTextForLanguage(mem.title, language)}</h3>
                  {mem.relationship && (
                    <span className="text-xs font-bold text-teal-700">{formatTextForLanguage(mem.relationship, language)}</span>
                  )}
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {formatTextForLanguage(mem.description, language)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Add Memory Modal */}
          {showAddMemoryModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 space-y-4">
                <h3 className="text-xl font-bold font-serif text-slate-900">Add Family Memory Item</h3>
                <form onSubmit={handleAddMemory} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Title / Name</label>
                    <input
                      type="text"
                      value={newMemTitle}
                      onChange={e => setNewMemTitle(e.target.value)}
                      placeholder="e.g. Granddaughter Meera"
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Relationship</label>
                    <input
                      type="text"
                      value={newMemRelationship}
                      onChange={e => setNewMemRelationship(e.target.value)}
                      placeholder="e.g. Granddaughter"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Category</label>
                    <select
                      value={newMemType}
                      onChange={e => setNewMemType(e.target.value as any)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    >
                      <option value="person">Family & Loved Ones</option>
                      <option value="place">Familiar Place / Homestead</option>
                      <option value="tradition">Cherished Tradition / Bihu</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Description / Warm Story</label>
                    <textarea
                      value={newMemDesc}
                      onChange={e => setNewMemDesc(e.target.value)}
                      rows={3}
                      placeholder="Short uplifting description to be read during reminiscence..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <AccessibleButton type="submit" variant="primary" size="md" className="flex-1">
                      Save Memory
                    </AccessibleButton>
                    <AccessibleButton type="button" variant="outline" size="md" onClick={() => setShowAddMemoryModal(false)} className="flex-1">
                      Cancel
                    </AccessibleButton>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ROUTINES & REMINDERS */}
      {activeTab === 'reminders' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Care Routines & Reminders
              </h2>
              <p className="text-sm text-slate-500">
                Scheduled hydration, medication, and calm walk prompts for {preferredName}.
              </p>
            </div>
            <AccessibleButton
              variant="primary"
              size="md"
              onClick={() => setShowAddReminderModal(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Routine
            </AccessibleButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reminders.map(rem => (
              <div key={rem.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-soft flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-md bg-teal-100 text-teal-800 text-xs font-bold">
                      {rem.scheduled_at}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {rem.recurrence_rule}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-base text-slate-900">{rem.title}</h4>
                  {rem.description && (
                    <p className="text-xs text-slate-600 mt-1">{rem.description}</p>
                  )}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  rem.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                }`}>
                  {rem.status}
                </span>
              </div>
            ))}
          </div>

          {/* Add Reminder Modal */}
          {showAddReminderModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 space-y-4">
                <h3 className="text-xl font-bold font-serif text-slate-900">Add Routine Reminder</h3>
                <form onSubmit={handleAddReminder} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Title</label>
                    <input
                      type="text"
                      value={newRemTitle}
                      onChange={e => setNewRemTitle(e.target.value)}
                      placeholder="e.g. Afternoon Brahmi tea"
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Scheduled Time</label>
                      <input
                        type="time"
                        value={newRemTime}
                        onChange={e => setNewRemTime(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Recurrence</label>
                      <select
                        value={newRemRecurrence}
                        onChange={e => setNewRemRecurrence(e.target.value as any)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                      >
                        <option value="morning">Morning</option>
                        <option value="daily">Daily</option>
                        <option value="evening">Evening</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <AccessibleButton type="submit" variant="primary" size="md" className="flex-1">
                      Save Routine
                    </AccessibleButton>
                    <AccessibleButton type="button" variant="outline" size="md" onClick={() => setShowAddReminderModal(false)} className="flex-1">
                      Cancel
                    </AccessibleButton>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: OBSERVATION NOTES */}
      {activeTab === 'notes' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
            <h3 className="font-extrabold text-lg text-slate-900">Add Clinical Observation Note</h3>
            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                value={newNoteText}
                onChange={e => setNewNoteText(e.target.value)}
                placeholder="Record behavioral observations, language recall notes, or family feedback..."
                rows={3}
                required
                className="w-full p-4 rounded-2xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500"
              />
              <div className="flex justify-end">
                <AccessibleButton type="submit" variant="primary" size="md">
                  Post Observation Note
                </AccessibleButton>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            {notes.map(note => (
              <div key={note.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold text-teal-800">Healthcare Attendant Note</span>
                  <span>{new Date(note.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <p className="text-slate-800 text-sm leading-relaxed">
                  {note.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ADAPTIVE PERSONALIZATION OVERRIDES */}
      {activeTab === 'settings' && personalization && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-serif">
                Adaptive Difficulty Controls & Overrides
              </h2>
              <p className="text-sm text-slate-500">
                Authorized caregivers can manually adjust starting difficulty or view the AI adaptation rationale.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Active Engine Adaptation Reason:</strong> {personalization.last_adaptation_reason}
              </div>
            </div>

            {/* Difficulty Controls per game */}
            <div className="space-y-4">
              {[
                { id: 'picture-matching', label: language === 'en' ? 'Picture Matching' : 'Picture Matching (ম্যাচিং ছবি)' },
                { id: 'sequence-recall', label: language === 'en' ? 'Sequence Recall' : 'Sequence Recall (অনুক্রম মনত পেলোৱা)' },
                { id: 'object-recognition', label: language === 'en' ? 'Everyday Object Recognition' : 'Everyday Object Recognition (দৈনন্দিন বস্তু)' },
                { id: 'cultural-quiz', label: language === 'en' ? 'Cultural Reminiscence Quiz' : 'Cultural Reminiscence Quiz (সাংস্কৃতিক কুইজ)' },
              ].map(game => {
                const currentLvl = personalization.difficulty_preferences[game.id] || 1;

                return (
                  <div key={game.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{game.label}</h4>
                      <p className="text-xs text-slate-500">Current target level: Level {currentLvl}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4].map(lvl => (
                        <button
                          key={lvl}
                          onClick={() => handleDifficultyOverride(game.id, lvl)}
                          className={`w-10 h-10 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                            currentLvl === lvl
                              ? 'bg-teal-600 text-white shadow-soft scale-105'
                              : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          L{lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
