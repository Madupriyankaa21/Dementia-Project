import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle, 
  Clock, 
  Volume2, 
  Bell, 
  Calendar,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { Reminder, TodayReminderView } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface RemindersListProps {
  reminders?: Reminder[];
  patientId?: string;
  patientName: string;
  onClose: () => void;
  onRefresh?: () => void;
}

export const RemindersList: React.FC<RemindersListProps> = ({
  reminders = [],
  patientId,
  patientName,
  onClose,
  onRefresh,
}) => {
  const { t, speak, highContrast } = useAccessibility();
  const [todayReminders, setTodayReminders] = useState<TodayReminderView[]>([]);
  const [legacyReminders, setLegacyReminders] = useState<Reminder[]>(reminders);

  useEffect(() => {
    if (patientId) {
      repo.getTodayReminders(patientId).then(list => setTodayReminders(list));
    }
  }, [patientId]);

  const handleMarkScheduledCompleted = async (rem: TodayReminderView) => {
    if (!patientId) return;
    soundEffects.playSuccess();
    speak(`Wonderful! You marked ${rem.reminder_title} as completed.`);
    await repo.markReminderCompleted(rem.reminder_id, patientId);
    const updated = await repo.getTodayReminders(patientId);
    setTodayReminders(updated);
    if (onRefresh) onRefresh();
  };

  const handleToggleLegacyStatus = async (rem: Reminder) => {
    const nextStatus = rem.status === 'completed' ? 'active' : 'completed';
    soundEffects.playTap();

    if (nextStatus === 'completed') {
      soundEffects.playSuccess();
      speak(`Wonderful! You finished your routine: ${rem.title}`);
    }

    setLegacyReminders(prev =>
      prev.map(r => (r.id === rem.id ? { ...r, status: nextStatus } : r))
    );

    await repo.updateReminderStatus(rem.id, nextStatus);
    if (onRefresh) onRefresh();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className={`max-w-2xl w-full max-h-[85vh] flex flex-col rounded-3xl shadow-elderly border overflow-hidden ${
        highContrast ? 'bg-white border-4 border-black text-black' : 'bg-white dark:bg-slate-800 border-teal-100 dark:border-slate-700 text-slate-800 dark:text-slate-100'
      }`}>
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-teal-50/50 dark:bg-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center shadow-soft">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold font-serif text-teal-950 dark:text-white">
                {t.patient.dailyReminders}
              </h2>
              <p className="text-sm text-teal-800/80 dark:text-teal-300 font-medium">
                Gentle routines for {patientName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-3 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            aria-label="Close Reminders"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Reminders List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {patientId ? (
            todayReminders.length === 0 ? (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <Sparkles className="w-8 h-8 mx-auto text-teal-500 mb-2" />
                <p className="text-base font-semibold">All daily routines are clear and peaceful for today.</p>
              </div>
            ) : (
              todayReminders.map(rem => {
                const isCompleted = rem.completion_status === 'completed';

                return (
                  <div
                    key={rem.reminder_id}
                    className={`p-5 rounded-2xl border-2 transition-all flex items-start justify-between gap-4 ${
                      isCompleted
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 opacity-90'
                        : 'bg-white dark:bg-slate-750 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-600 shadow-soft'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200">
                          {rem.reminder_time}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {rem.reminder_category}
                        </span>
                      </div>

                      <h3 className={`text-lg font-bold ${isCompleted ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {rem.reminder_title}
                      </h3>

                      {rem.reminder_description && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {rem.reminder_description}
                        </p>
                      )}

                      {rem.optional_instructions && (
                        <p className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                          💡 {rem.optional_instructions}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0 mt-1">
                      <button
                        onClick={() => speak(`${rem.reminder_title}. Scheduled for ${rem.reminder_time}. ${rem.reminder_description}`)}
                        className="p-2 rounded-xl text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                        title="Read aloud"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>

                      {isCompleted ? (
                        <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                      ) : (
                        <button
                          onClick={() => handleMarkScheduledCompleted(rem)}
                          className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-colors"
                        >
                          Mark Done
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )
          ) : (
            legacyReminders.map(rem => {
              const isCompleted = rem.status === 'completed';

              return (
                <div
                  key={rem.id}
                  onClick={() => handleToggleLegacyStatus(rem)}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between gap-4 ${
                    isCompleted
                      ? 'bg-emerald-50/70 border-emerald-300 opacity-90'
                      : 'bg-white hover:bg-slate-50 border-slate-200 shadow-soft'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-100 text-teal-800">
                        {rem.scheduled_at}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {rem.recurrence_rule}
                      </span>
                    </div>

                    <h3 className={`text-lg font-bold ${isCompleted ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                      {rem.title}
                    </h3>

                    {rem.description && (
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {rem.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 mt-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(`${rem.title}. Scheduled for ${rem.scheduled_at}. ${rem.description || ''}`);
                      }}
                      className="p-2 rounded-xl text-teal-700 hover:bg-teal-50 transition-colors"
                      title="Read aloud"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>

                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isCompleted ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {isCompleted && <CheckCircle className="w-5 h-5" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 text-white font-semibold text-sm hover:bg-slate-900 dark:hover:bg-slate-600 transition-colors cursor-pointer"
          >
            Close Routines
          </button>
        </div>

      </div>
    </div>
  );
};
