import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  Clock, 
  Droplets, 
  Footprints, 
  Moon, 
  Coffee, 
  Utensils, 
  Sparkles, 
  HeartPulse, 
  Calendar,
  Volume2,
  Check,
  AlertTriangle,
  X,
  ChevronRight,
  ShieldCheck,
  BellRing
} from 'lucide-react';
import { TodayReminderView, DailyRoutineProgress, ReminderCategory } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';
import { AccessibleButton } from '../common/AccessibleButton';

interface PatientDailyRoutineProps {
  patientId: string;
  patientName: string;
}

export const PatientDailyRoutine: React.FC<PatientDailyRoutineProps> = ({
  patientId,
  patientName,
}) => {
  const { t, speak, highContrast } = useAccessibility();

  const [reminders, setReminders] = useState<TodayReminderView[]>([]);
  const [progress, setProgress] = useState<DailyRoutineProgress>({
    total: 0,
    completed: 0,
    pending: 0,
    missed: 0,
    percentage: 0,
  });
  const [activeNotification, setActiveNotification] = useState<TodayReminderView | null>(null);
  const [browserPerm, setBrowserPerm] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );

  const loadData = async () => {
    const todayList = await repo.getTodayReminders(patientId);
    setReminders(todayList);

    const prog = await repo.getTodayRoutineProgress(patientId);
    setProgress(prog);

    // Check for any currently due reminders that haven't been acknowledged or completed
    const due = todayList.find(r => r.is_due_now && r.completion_status !== 'completed' && !r.acknowledged_at);
    if (due && (!activeNotification || activeNotification.reminder_id !== due.reminder_id)) {
      setActiveNotification(due);
      soundEffects.playReminder();
      speak(`Gentle reminder for ${patientName}: It is time for ${due.reminder_title}. ${due.optional_instructions || due.reminder_description}`);

      // Browser notification if granted
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`CogniCare: ${due.reminder_title}`, {
            body: due.optional_instructions || due.reminder_description || `Scheduled for ${due.reminder_time}`,
            icon: '/favicon.ico',
          });
        } catch (e) {
          console.warn('Browser notification trigger failed:', e);
        }
      }
    }
  };

  useEffect(() => {
    loadData();
    // Periodic check every 25 seconds for scheduled routine updates
    const interval = setInterval(loadData, 25000);
    return () => clearInterval(interval);
  }, [patientId]);

  const requestBrowserNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      setBrowserPerm(perm);
      if (perm === 'granted') {
        soundEffects.playTap();
        speak('Browser reminder notifications are now enabled.');
      }
    }
  };

  const handleMarkCompleted = async (reminderId: string) => {
    soundEffects.playSuccess();
    const updated = await repo.markReminderCompleted(reminderId, patientId);
    speak('Wonderful job! You marked this activity as completed.');

    if (activeNotification && activeNotification.reminder_id === reminderId) {
      setActiveNotification(null);
    }
    await loadData();
  };

  const handleAcknowledge = async (reminderId: string) => {
    soundEffects.playTap();
    await repo.acknowledgeReminder(reminderId, patientId);
    if (activeNotification && activeNotification.reminder_id === reminderId) {
      setActiveNotification(null);
    }
    await loadData();
  };

  const getCategoryConfig = (category: ReminderCategory) => {
    switch (category) {
      case 'Medication Reminder':
        return {
          icon: <HeartPulse className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
          color: 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-900',
        };
      case 'Breakfast':
        return {
          icon: <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
          color: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900',
        };
      case 'Lunch':
        return {
          icon: <Utensils className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
          color: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
        };
      case 'Dinner':
        return {
          icon: <Utensils className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
          color: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900',
        };
      case 'Drinking Water':
        return {
          icon: <Droplets className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
          color: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-900',
        };
      case 'Exercise / Walking':
        return {
          icon: <Footprints className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
          color: 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-900',
        };
      case 'Personal Hygiene':
        return {
          icon: <Sparkles className="w-5 h-5 text-violet-600 dark:text-violet-400" />,
          color: 'bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-900',
        };
      case 'Doctor Appointment':
        return {
          icon: <HeartPulse className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
          color: 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-900',
        };
      case 'Sleep Time':
        return {
          icon: <Moon className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
          color: 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-900',
        };
      default:
        return {
          icon: <Calendar className="w-5 h-5 text-slate-600 dark:text-slate-400" />,
          color: 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700',
        };
    }
  };

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="space-y-6">
      
      {/* ===================== ACTIVE DUE NOTIFICATION BANNER ===================== */}
      {activeNotification && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500 via-amber-600 to-teal-600 text-white shadow-card animate-in fade-in slide-in-from-top-4 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <BellRing className="w-7 h-7 animate-bounce" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 text-white">
                  Scheduled Reminder Due Now · {activeNotification.reminder_time}
                </span>
                <h3 className="text-2xl font-extrabold font-serif mt-1">
                  Time for your {activeNotification.reminder_category}: {activeNotification.reminder_title}
                </h3>
              </div>
            </div>

            <button
              onClick={() => handleAcknowledge(activeNotification.reminder_id)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Acknowledge & Dismiss"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-sm sm:text-base text-amber-50 leading-relaxed font-medium">
            {activeNotification.optional_instructions || activeNotification.reminder_description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <AccessibleButton
              variant="accent"
              size="md"
              onClick={() => handleMarkCompleted(activeNotification.reminder_id)}
              icon={<Check className="w-5 h-5" />}
              className="bg-white text-emerald-900 hover:bg-emerald-50 font-bold"
            >
              Mark as Completed
            </AccessibleButton>

            <AccessibleButton
              variant="outline"
              size="md"
              onClick={() => handleAcknowledge(activeNotification.reminder_id)}
              className="border-white/40 text-white hover:bg-white/10"
            >
              Acknowledge Routine
            </AccessibleButton>

            <button
              onClick={() => speak(`${activeNotification.reminder_title}. ${activeNotification.optional_instructions || activeNotification.reminder_description}`)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer ml-auto"
              title="Listen aloud"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ===================== SECTION HEADER & STATS ===================== */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
              Caregiver Scheduled Schedule
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif mt-1">
            Today’s Routine & Reminders
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {todayFormatted} · Personalized daily schedule configured by your caregiver
          </p>
        </div>

        {/* Browser notification permission request button */}
        {browserPerm === 'default' && (
          <button
            onClick={requestBrowserNotifications}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-300 hover:bg-teal-200 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" /> Enable Browser Notifications
          </button>
        )}
      </div>

      {/* ===================== DAILY ROUTINE PROGRESS CARD ===================== */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border-2 border-teal-200/80 dark:border-slate-700 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white font-serif">
              Today's Routine Progress
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Progress updates automatically in real-time for both you and your caregiver
            </p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-teal-700 dark:text-teal-300">
              {progress.percentage}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Completed</span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-3.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-500 rounded-full"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>

        {/* Counter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-center">
            <p className="text-slate-500 dark:text-slate-400 font-medium">Total Scheduled</p>
            <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">{progress.total}</p>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
            <p className="text-emerald-700 dark:text-emerald-300 font-bold">✓ Completed</p>
            <p className="text-xl font-extrabold text-emerald-900 dark:text-emerald-100 mt-0.5">{progress.completed}</p>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center">
            <p className="text-amber-700 dark:text-amber-300 font-bold">○ Pending</p>
            <p className="text-xl font-extrabold text-amber-900 dark:text-amber-100 mt-0.5">{progress.pending}</p>
          </div>

          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-center">
            <p className="text-rose-700 dark:text-rose-300 font-bold">⚠ Missed</p>
            <p className="text-xl font-extrabold text-rose-900 dark:text-rose-100 mt-0.5">{progress.missed}</p>
          </div>
        </div>
      </div>

      {/* ===================== REMINDER CARDS LIST ===================== */}
      {reminders.length > 0 ? (
        <div className="space-y-4">
          {reminders.map(rem => {
            const isCompleted = rem.completion_status === 'completed';
            const isMissed = rem.completion_status === 'missed';
            const catConfig = getCategoryConfig(rem.reminder_category);

            return (
              <div
                key={rem.reminder_id}
                className={`p-6 rounded-3xl border-2 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
                  isCompleted
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                    : isMissed
                    ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-soft'
                }`}
              >
                {/* Left Section: Time, Category, Content */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-xl text-xs font-extrabold bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 font-mono">
                      {rem.reminder_time}
                    </span>

                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1 ${catConfig.color}`}>
                      {catConfig.icon}
                      <span>{rem.reminder_category}</span>
                    </span>

                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      • {rem.repeat_frequency}
                    </span>
                  </div>

                  <h3 className={`text-xl font-extrabold ${isCompleted ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {rem.reminder_title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    {rem.reminder_description}
                  </p>

                  {rem.optional_instructions && (
                    <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
                      <strong>Instructions:</strong> {rem.optional_instructions}
                    </div>
                  )}

                  {isCompleted && rem.completed_at && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed at {new Date(rem.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>

                {/* Right Section: Status Badge & Mark as Completed Button */}
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
                  <button
                    onClick={() => speak(`${rem.reminder_title}. Scheduled for ${rem.reminder_time}. ${rem.optional_instructions || rem.reminder_description}`)}
                    className="p-3 rounded-2xl text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Listen aloud"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>

                  {isCompleted ? (
                    <div className="px-4 py-2.5 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 font-bold text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span>Completed</span>
                    </div>
                  ) : (
                    <AccessibleButton
                      variant="primary"
                      size="md"
                      onClick={() => handleMarkCompleted(rem.reminder_id)}
                      icon={<Check className="w-4 h-4" />}
                      className="bg-emerald-600 hover:bg-emerald-700 font-bold w-full sm:w-auto"
                    >
                      Mark as Completed
                    </AccessibleButton>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 space-y-2">
          <Calendar className="w-10 h-10 text-teal-600 mx-auto" />
          <p className="text-base font-bold text-slate-700 dark:text-slate-300">No Reminders Scheduled for Today</p>
          <p className="text-xs">Your caregiver hasn't added any routines for today yet.</p>
        </div>
      )}

    </section>
  );
};
