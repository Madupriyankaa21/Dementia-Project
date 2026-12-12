import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Plus, 
  Edit3, 
  Trash2, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  ToggleLeft, 
  ToggleRight, 
  Droplets, 
  Footprints, 
  Moon, 
  Coffee, 
  Utensils, 
  Sparkles, 
  HeartPulse, 
  Activity, 
  Filter, 
  X, 
  Check, 
  Info,
  UserCheck,
  RefreshCw,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { 
  ScheduledReminder, 
  ReminderCategory, 
  ReminderRepeatFrequency, 
  TodayReminderView, 
  DailyRoutineProgress,
  RegisteredPatient 
} from '../../types/database';
import { repo } from '../../lib/db/repository';
import { AccessibleButton } from '../common/AccessibleButton';

interface CaregiverReminderManagementProps {
  patient: RegisteredPatient;
  caregiverId: string;
}

const CATEGORIES: ReminderCategory[] = [
  'Medication Reminder',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Drinking Water',
  'Exercise / Walking',
  'Personal Hygiene',
  'Doctor Appointment',
  'Sleep Time',
  'Other Daily Activities'
];

const REPEAT_FREQUENCIES: ReminderRepeatFrequency[] = [
  'Once',
  'Every Day',
  'Selected Days of the Week',
  'Custom Schedule'
];

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CaregiverReminderManagement: React.FC<CaregiverReminderManagementProps> = ({
  patient,
  caregiverId
}) => {
  const [allReminders, setAllReminders] = useState<ScheduledReminder[]>([]);
  const [todayReminders, setTodayReminders] = useState<TodayReminderView[]>([]);
  const [progress, setProgress] = useState<DailyRoutineProgress>({
    total: 0,
    completed: 0,
    pending: 0,
    missed: 0,
    percentage: 0
  });
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'missed'>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal State for Add / Edit
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<ReminderCategory>('Medication Reminder');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState<string>('08:00 AM');
  const [repeatFrequency, setRepeatFrequency] = useState<ReminderRepeatFrequency>('Every Day');
  const [repeatDays, setRepeatDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [instructions, setInstructions] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [scheduled, todayList, prog] = await Promise.all([
        repo.getPatientScheduledReminders(patient.patient_id),
        repo.getTodayReminders(patient.patient_id),
        repo.getTodayRoutineProgress(patient.patient_id)
      ]);
      setAllReminders(scheduled);
      setTodayReminders(todayList);
      setProgress(prog);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto sync telemetry every 15 seconds
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, [patient.patient_id]);

  const handleOpenAddModal = () => {
    setEditingReminderId(null);
    setTitle('');
    setDescription('');
    setCategory('Medication Reminder');
    setDate(new Date().toISOString().split('T')[0]);
    setTime('08:00 AM');
    setRepeatFrequency('Every Day');
    setRepeatDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    setInstructions('');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (r: ScheduledReminder) => {
    setEditingReminderId(r.reminder_id);
    setTitle(r.reminder_title);
    setDescription(r.reminder_description);
    setCategory(r.reminder_category);
    setDate(r.reminder_date);
    setTime(r.reminder_time);
    setRepeatFrequency(r.repeat_frequency);
    setRepeatDays(r.repeat_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    setInstructions(r.optional_instructions || '');
    setFormError('');
    setShowModal(true);
  };

  const toggleDay = (day: string) => {
    if (repeatDays.includes(day)) {
      if (repeatDays.length === 1) return; // Keep at least one day
      setRepeatDays(repeatDays.filter(d => d !== day));
    } else {
      setRepeatDays([...repeatDays, day]);
    }
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a reminder title');
      return;
    }
    if (!description.trim()) {
      setFormError('Please enter a reminder description');
      return;
    }

    if (editingReminderId) {
      await repo.updateScheduledReminder(editingReminderId, {
        reminder_title: title.trim(),
        reminder_description: description.trim(),
        reminder_category: category,
        reminder_date: date,
        reminder_time: time,
        repeat_frequency: repeatFrequency,
        repeat_days: repeatDays,
        optional_instructions: instructions.trim() || undefined,
      });
    } else {
      await repo.createScheduledReminder({
        patient_id: patient.patient_id,
        caregiver_id: caregiverId,
        reminder_title: title.trim(),
        reminder_description: description.trim(),
        reminder_category: category,
        reminder_date: date,
        reminder_time: time,
        repeat_frequency: repeatFrequency,
        repeat_days: repeatDays,
        optional_instructions: instructions.trim() || undefined,
        is_active: true,
      });
    }

    setShowModal(false);
    await loadData();
  };

  const handleToggleActive = async (reminder: ScheduledReminder) => {
    await repo.toggleScheduledReminderActive(reminder.reminder_id, !reminder.is_active);
    await loadData();
  };

  const handleDeleteReminder = async (reminderId: string, titleStr: string) => {
    if (window.confirm(`Are you sure you want to delete the reminder "${titleStr}"?`)) {
      await repo.deleteScheduledReminder(reminderId);
      await loadData();
    }
  };

  // Category Icon Resolver
  const getCategoryIcon = (cat: ReminderCategory) => {
    switch (cat) {
      case 'Medication Reminder':
        return <HeartPulse className="w-5 h-5 text-rose-500" />;
      case 'Breakfast':
        return <Coffee className="w-5 h-5 text-amber-500" />;
      case 'Lunch':
      case 'Dinner':
        return <Utensils className="w-5 h-5 text-orange-500" />;
      case 'Drinking Water':
        return <Droplets className="w-5 h-5 text-sky-500" />;
      case 'Exercise / Walking':
        return <Footprints className="w-5 h-5 text-emerald-500" />;
      case 'Personal Hygiene':
        return <Sparkles className="w-5 h-5 text-teal-500" />;
      case 'Doctor Appointment':
        return <AlertCircle className="w-5 h-5 text-purple-500" />;
      case 'Sleep Time':
        return <Moon className="w-5 h-5 text-indigo-500" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  // Find today's completion status for a reminder
  const getTodayStatus = (reminderId: string) => {
    const todayItem = todayReminders.find(t => t.reminder_id === reminderId);
    if (!todayItem) return null;
    return {
      status: todayItem.completion_status,
      completed_at: todayItem.completed_at,
    };
  };

  // Filtered Today Reminders
  const filteredTodayReminders = todayReminders.filter(r => {
    if (filter === 'all') return true;
    return r.completion_status === filter;
  });

  return (
    <div className="space-y-6">
      
      {/* Header section with Add Button & Patient context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-soft">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2.5 rounded-xl bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white font-serif">
                Manage Reminders & Daily Routine
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Schedule clinical, nutritional, and daily care routines for <strong className="text-teal-700 dark:text-teal-400">{patient.full_name}</strong> ({patient.patient_id}).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            title="Refresh routine telemetry"
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <AccessibleButton
            onClick={handleOpenAddModal}
            className="bg-teal-700 hover:bg-teal-800 text-white font-bold py-3 px-5 rounded-2xl shadow-soft flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Reminder</span>
          </AccessibleButton>
        </div>
      </div>

      {/* Routine Telemetry Summary Card (Today's Progress) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-900 via-slate-900 to-indigo-950 text-white shadow-xl border border-teal-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  Live Patient Telemetry
                </span>
                <span className="text-xs text-slate-300 font-medium">
                  Today: {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <h3 className="text-xl font-black mt-1 font-serif">Today's Routine Adherence</h3>
            </div>
            
            <div className="text-right">
              <span className="text-3xl font-extrabold text-teal-300">{progress.percentage}%</span>
              <p className="text-xs text-slate-300 font-medium">Adherence Score</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-800/80 rounded-full h-3.5 p-0.5 overflow-hidden border border-white/10">
              <div 
                className="bg-gradient-to-r from-teal-400 via-emerald-400 to-teal-200 h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>

          {/* Metric Stats Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-xs text-slate-400 font-medium block">Total Scheduled</span>
              <span className="text-2xl font-bold text-white mt-1 block">{progress.total}</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-xs text-emerald-300 font-medium block">Completed by Patient</span>
              <span className="text-2xl font-bold text-emerald-300 mt-1 block">{progress.completed}</span>
            </div>
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
              <span className="text-xs text-amber-300 font-medium block">Pending Completion</span>
              <span className="text-2xl font-bold text-amber-300 mt-1 block">{progress.pending}</span>
            </div>
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
              <span className="text-xs text-rose-300 font-medium block">Missed / Overdue</span>
              <span className="text-2xl font-bold text-rose-300 mt-1 block">{progress.missed}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-teal-200/80 bg-teal-950/40 p-3 rounded-xl border border-teal-500/20">
            <Info className="w-4 h-4 text-teal-400 shrink-0" />
            <span>
              Telemetry automatically updates when {patient.full_name} completes reminders on their dashboard. No manual caregiver verification required.
            </span>
          </div>
        </div>
      </div>

      {/* Routine Filter and Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Filter:</span>
        </div>
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
          {(['all', 'pending', 'completed', 'missed'] as const).map(tabKey => (
            <button
              key={tabKey}
              onClick={() => setFilter(tabKey)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                filter === tabKey
                  ? 'bg-teal-700 text-white dark:bg-teal-600 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tabKey} {tabKey === 'all' ? `(${todayReminders.length})` : tabKey === 'completed' ? `(${progress.completed})` : tabKey === 'pending' ? `(${progress.pending})` : `(${progress.missed})`}
            </button>
          ))}
        </div>
      </div>

      {/* Today's Live Status Table / Cards */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-soft">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50/60 dark:bg-slate-800/40">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Today's Routine Activity Telemetry</span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredTodayReminders.length} of {todayReminders.length} scheduled today
          </span>
        </div>

        {filteredTodayReminders.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
              No reminders in this view for today
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {filter !== 'all' 
                ? `There are currently no reminders marked as ${filter}.` 
                : 'No routines scheduled for today. Click "Add Reminder" to create one.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {filteredTodayReminders.map(reminder => (
              <div 
                key={reminder.reminder_id} 
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-750 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-700 shrink-0">
                    {getCategoryIcon(reminder.reminder_category)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-bold text-slate-900 dark:text-white">
                        {reminder.reminder_title}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200">
                        {reminder.reminder_category}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold">
                        {reminder.reminder_time}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {reminder.reminder_description}
                    </p>

                    {reminder.optional_instructions && (
                      <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2 rounded-xl inline-block mt-1 font-medium border border-amber-200 dark:border-amber-800/50">
                        💡 Instruction: {reminder.optional_instructions}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Status & Patient Timestamp */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                  {reminder.completion_status === 'completed' && (
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed by Patient
                      </span>
                      {reminder.completed_at && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                          {new Date(reminder.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  )}

                  {reminder.completion_status === 'pending' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                      <Clock className="w-3.5 h-3.5" /> Pending Patient Action
                    </span>
                  )}

                  {reminder.completion_status === 'missed' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200 border border-rose-300 dark:border-rose-700">
                      <AlertTriangle className="w-3.5 h-3.5" /> Overdue / Missed
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Complete Scheduled Reminders List (CRUD Section) */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-soft">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50/60 dark:bg-slate-800/40">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>All Master Scheduled Reminders ({allReminders.length})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Edit schedules, adjust frequency, or toggle active status anytime.
            </p>
          </div>
        </div>

        {allReminders.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
              No reminders configured yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Click the "Add Reminder" button to set up your first clinical or daily routine reminder.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {allReminders.map(reminder => {
              const todayStatus = getTodayStatus(reminder.reminder_id);

              return (
                <div 
                  key={reminder.reminder_id}
                  className={`p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    !reminder.is_active ? 'opacity-60 bg-slate-50/60 dark:bg-slate-900/40' : 'hover:bg-slate-50/50 dark:hover:bg-slate-750'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-700 shrink-0">
                      {getCategoryIcon(reminder.reminder_category)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-bold text-slate-900 dark:text-white">
                          {reminder.reminder_title}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                          {reminder.reminder_category}
                        </span>
                        <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
                          {reminder.reminder_time}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          • Repeat: {reminder.repeat_frequency}
                          {reminder.repeat_frequency === 'Selected Days of the Week' && reminder.repeat_days && (
                            ` (${reminder.repeat_days.join(', ')})`
                          )}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {reminder.reminder_description}
                      </p>

                      {reminder.optional_instructions && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                          "{reminder.optional_instructions}"
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-xs pt-1">
                        <span className={`inline-flex items-center gap-1 font-bold ${reminder.is_active ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>
                          {reminder.is_active ? '● Active' : '○ Inactive'}
                        </span>
                        {todayStatus && (
                          <span className="text-slate-500 dark:text-slate-400">
                            Today: <strong className="capitalize">{todayStatus.status}</strong>
                            {todayStatus.completed_at && ` at ${new Date(todayStatus.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions: Toggle Active, Edit, Delete */}
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <button
                      onClick={() => handleToggleActive(reminder)}
                      title={reminder.is_active ? 'Deactivate reminder' : 'Activate reminder'}
                      className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-1 text-xs font-medium"
                    >
                      {reminder.is_active ? (
                        <>
                          <ToggleRight className="w-5 h-5 text-teal-600" />
                          <span className="hidden sm:inline">Active</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-5 h-5 text-slate-400" />
                          <span className="hidden sm:inline">Inactive</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(reminder)}
                      title="Edit reminder"
                      className="p-2 rounded-xl text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDeleteReminder(reminder.reminder_id, reminder.reminder_title)}
                      title="Delete reminder"
                      className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===================== ADD / EDIT MODAL ===================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-serif">
                  {editingReminderId ? 'Edit Reminder Schedule' : 'Create Routine Reminder'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 text-xs font-semibold flex items-center gap-2 border border-rose-200 dark:border-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveReminder} className="mt-5 space-y-4">
              
              {/* Category */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Reminder Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReminderCategory)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Reminder Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Morning Blood Pressure Medicine"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Take 1 tablet of Amlodipine 5mg with a glass of water."
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  required
                />
              </div>

              {/* Date and Time row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Date (YYYY-MM-DD) *
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Time (e.g. 08:30 AM) *
                  </label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="08:30 AM"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              {/* Repeat Frequency */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Repeat Frequency *
                </label>
                <select
                  value={repeatFrequency}
                  onChange={(e) => setRepeatFrequency(e.target.value as ReminderRepeatFrequency)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {REPEAT_FREQUENCIES.map(freq => (
                    <option key={freq} value={freq}>{freq}</option>
                  ))}
                </select>
              </div>

              {/* Days of Week Selection (if Selected Days or Custom) */}
              {(repeatFrequency === 'Selected Days of the Week' || repeatFrequency === 'Custom Schedule') && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Active Days of the Week
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS_OF_WEEK.map(d => {
                      const isSelected = repeatDays.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleDay(d)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            isSelected
                              ? 'bg-teal-700 text-white shadow-sm dark:bg-teal-600'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional Instructions */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Optional Patient Instructions
                </label>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Please take after breakfast with lukewarm water"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <AccessibleButton
                  type="submit"
                  className="bg-teal-700 hover:bg-teal-800 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-soft"
                >
                  {editingReminderId ? 'Update Reminder' : 'Save Reminder'}
                </AccessibleButton>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

