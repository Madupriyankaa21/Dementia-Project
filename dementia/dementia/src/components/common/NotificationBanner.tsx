import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle2, X, Check, Volume2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { repo } from '../../lib/db/repository';
import { soundEffects } from '../../lib/audio/soundEffects';
import { ScheduledReminder } from '../../types/database';

export const NotificationBanner: React.FC = () => {
  const { currentUser, role, registeredPatient } = useAuth();
  const [activeDueReminder, setActiveDueReminder] = useState<ScheduledReminder | null>(null);
  const [dismissedReminderIds, setDismissedReminderIds] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const lastChimedReminderId = useRef<string | null>(null);

  // Periodically check for due reminders for the logged-in patient
  useEffect(() => {
    if (!currentUser || role !== 'patient') {
      setActiveDueReminder(null);
      return;
    }

    const patientId = registeredPatient?.patient_id || currentUser.id;

    const checkDueReminders = async () => {
      try {
        // Trigger due reminder notification records in repository
        await repo.triggerDueReminderNotifications(patientId);

        const todayReminders = await repo.getTodayReminders(patientId);
        // Find first due reminder that is not yet completed, not acknowledged, and not dismissed in this session
        const due = todayReminders.find(
          r => r.is_due_now &&
               r.completion_status !== 'completed' &&
               !r.acknowledged_at &&
               !dismissedReminderIds.has(r.reminder_id)
        );

        if (due) {
          setActiveDueReminder(due);
          // Play chime sound only once per reminder
          if (lastChimedReminderId.current !== due.reminder_id) {
            try {
              soundEffects.playReminder();
            } catch {
              // audio context fallback
            }
            lastChimedReminderId.current = due.reminder_id;
          }
        } else {
          setActiveDueReminder(null);
        }
      } catch (err) {
        console.error('Failed checking due reminders:', err);
      }
    };

    checkDueReminders();
    const interval = setInterval(checkDueReminders, 15000);
    return () => clearInterval(interval);
  }, [currentUser, role, registeredPatient, dismissedReminderIds]);

  if (!activeDueReminder) return null;

  const patientId = registeredPatient?.patient_id || currentUser?.id || 'PID-2026-001';

  // "Acknowledge" button: records acknowledgement without completing the reminder
  const handleAcknowledge = async () => {
    setIsProcessing(true);
    try {
      await repo.acknowledgeReminder(activeDueReminder.reminder_id, patientId);
      // Dismiss popup after acknowledging
      setDismissedReminderIds(prev => new Set(prev).add(activeDueReminder.reminder_id));
      setActiveDueReminder(null);
    } catch (err) {
      console.error('Failed to acknowledge reminder:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // "Dismiss" button: closes banner without deleting or modifying reminder
  const handleDismiss = () => {
    setDismissedReminderIds(prev => new Set(prev).add(activeDueReminder.reminder_id));
    setActiveDueReminder(null);
  };

  // "Mark as Completed" quick action
  const handleComplete = async () => {
    setIsProcessing(true);
    try {
      await repo.markReminderCompleted(activeDueReminder.reminder_id, patientId, undefined, 'patient');
      setDismissedReminderIds(prev => new Set(prev).add(activeDueReminder.reminder_id));
      setActiveDueReminder(null);
    } catch (err) {
      console.error('Failed to mark reminder completed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-20 right-4 z-50 max-w-md w-full animate-in slide-in-from-top-4 fade-in duration-300"
    >
      <div className="bg-white dark:bg-slate-900 border-2 border-amber-500/80 rounded-2xl shadow-elevated p-4 sm:p-5 text-slate-800 dark:text-slate-100 ring-4 ring-amber-500/10">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white flex items-center justify-center shrink-0 shadow-soft animate-bounce">
            <Bell className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                {activeDueReminder.reminder_category || 'Routine Alert'}
              </span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                Scheduled for {activeDueReminder.reminder_time}
              </span>
            </div>

            <h4 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white mt-1 leading-snug">
              {activeDueReminder.reminder_title}
            </h4>

            {activeDueReminder.optional_instructions ? (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                {activeDueReminder.optional_instructions}
              </p>
            ) : activeDueReminder.reminder_description ? (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                {activeDueReminder.reminder_description}
              </p>
            ) : null}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <button
                disabled={isProcessing}
                onClick={handleAcknowledge}
                className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-soft transition-colors cursor-pointer flex items-center gap-1.5"
                title="Acknowledge reminder (keeps status pending until completed)"
              >
                <Check className="w-4 h-4" />
                <span>Acknowledge</span>
              </button>

              <button
                disabled={isProcessing}
                onClick={handleComplete}
                className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-soft transition-colors cursor-pointer flex items-center gap-1.5"
                title="Mark reminder as completed"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Completed</span>
              </button>

              <button
                disabled={isProcessing}
                onClick={handleDismiss}
                className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Dismiss popup (does not delete reminder)"
              >
                Dismiss
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            aria-label="Dismiss Alert"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

