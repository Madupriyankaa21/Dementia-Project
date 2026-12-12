import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Filter, 
  Trash2, 
  Calendar,
  Sparkles,
  ArrowRight,
  Info,
  Heart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { repo } from '../lib/db/repository';
import { NotificationItem, NotificationType } from '../types/database';
import { BackButton } from '../components/common/BackButton';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { Link } from 'react-router-dom';

type FilterTab = 'all' | 'unread' | 'due' | 'completed' | 'memory' | 'system';

export const NotificationsPage: React.FC = () => {
  const { currentUser, role, registeredPatient } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [loading, setLoading] = useState<boolean>(true);

  const isCaregiver = role === 'caregiver';
  const patientId = registeredPatient?.patient_id;
  const userId = currentUser?.id;

  const loadNotifications = async () => {
    if (!currentUser) return;
    try {
      setLoading(true);
      const list = await repo.getNotifications(userId, patientId, role || undefined);
      setNotifications(list);
    } catch (err) {
      console.error('Failed loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 8000);
    return () => clearInterval(interval);
  }, [currentUser, role, registeredPatient]);

  const handleMarkAsRead = async (notifId: string) => {
    await repo.markNotificationAsRead(notifId);
    setNotifications(prev =>
      prev.map(n => (n.notification_id === notifId ? { ...n, is_read: true } : n))
    );
  };

  const handleMarkAllAsRead = async () => {
    await repo.markAllNotificationsAsRead(userId, patientId, role || undefined);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const handleDismiss = async (notifId: string) => {
    await repo.dismissNotification(notifId);
    setNotifications(prev => prev.filter(n => n.notification_id !== notifId));
  };

  const handleAcknowledgeReminder = async (remId?: string) => {
    if (!remId || !patientId) return;
    await repo.acknowledgeReminder(remId, patientId);
    await loadNotifications();
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Filtered notifications
  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'unread') return !n.is_read;
    if (activeTab === 'due') return n.notification_type === 'due_reminder';
    if (activeTab === 'completed') return n.notification_type === 'reminder_completed';
    if (activeTab === 'memory') return n.notification_type === 'memory_alert';
    if (activeTab === 'system') return n.notification_type === 'system' || n.notification_type === 'reminder_acknowledged';
    return true; // 'all'
  });

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'memory_alert':
        return <AlertCircle className="w-5 h-5 text-rose-500" />;
      case 'due_reminder':
        return <Clock className="w-5 h-5 text-amber-500" />;
      case 'reminder_completed':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'reminder_acknowledged':
        return <Bell className="w-5 h-5 text-teal-600" />;
      case 'system':
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <BackButton fallbackTo={isCaregiver ? '/caregiver' : '/patient'} label="Back" />
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
                Notification Center
              </h1>
            </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 sm:ml-12">
            {isCaregiver
              ? 'Real-time patient routine completions, assessments, and clinical alerts.'
              : 'Your daily routine reminders, schedule alerts, and helpful messages.'}
          </p>
        </div>

        {/* Mark All Read Action */}
        {unreadCount > 0 && (
          <AccessibleButton
            onClick={handleMarkAllAsRead}
            variant="outline"
            size="md"
            className="self-start sm:self-auto flex items-center gap-2 cursor-pointer font-bold"
          >
            <CheckCheck className="w-4 h-4 text-teal-600" />
            <span>Mark All as Read ({unreadCount})</span>
          </AccessibleButton>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 py-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'all'
              ? 'bg-teal-600 text-white shadow-soft'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          All ({notifications.length})
        </button>

        <button
          onClick={() => setActiveTab('unread')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'unread'
              ? 'bg-teal-600 text-white shadow-soft'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <span>Unread</span>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-600 text-white font-bold">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('due')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'due'
              ? 'bg-amber-600 text-white shadow-soft'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          Due Reminders
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'completed'
              ? 'bg-emerald-600 text-white shadow-soft'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          Completed Activities
        </button>

        {isCaregiver && (
          <button
            onClick={() => setActiveTab('memory')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'memory'
                ? 'bg-rose-600 text-white shadow-soft'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Memory Alerts</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('system')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'system'
              ? 'bg-blue-600 text-white shadow-soft'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          System & History
        </button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-card">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Bell className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            No Notifications Here
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            {activeTab === 'unread'
              ? 'You are all caught up! There are no unread notifications.'
              : 'No activity logs found for this filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map(notif => (
            <div
              key={notif.notification_id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all shadow-card flex items-start gap-4 ${
                !notif.is_read
                  ? 'bg-teal-50/50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800 ring-2 ring-teal-500/10'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Type Icon */}
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                {getNotificationIcon(notif.notification_type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      {notif.reminder_title || (notif.notification_type === 'due_reminder' ? 'Daily Routine Reminder' : 'CogniCare Alert')}
                    </h4>
                    {!notif.is_read && (
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-600" title="Unread" />
                    )}
                  </div>

                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(notif.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
                  {notif.notification_message}
                </p>

                {notif.optional_instructions && (
                  <p className="text-xs text-teal-700 dark:text-teal-400 font-medium mt-1 bg-teal-50 dark:bg-teal-950/40 p-2 rounded-lg">
                    Instructions: {notif.optional_instructions}
                  </p>
                )}

                {/* Card Actions */}
                <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {!notif.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(notif.notification_id)}
                      className="text-xs font-bold text-teal-700 dark:text-teal-300 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}

                  {notif.notification_type === 'memory_alert' && isCaregiver && (
                    <Link
                      to="/caregiver"
                      className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>View in Manage Memories</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}

                  {notif.notification_type === 'due_reminder' && (
                    <>
                      <button
                        onClick={() => handleAcknowledgeReminder(notif.reminder_id)}
                        className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        Acknowledge
                      </button>
                      <Link
                        to="/reminders"
                        className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
                      >
                        <span>Go to Routine</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </>
                  )}

                  <button
                    onClick={() => handleDismiss(notif.notification_id)}
                    className="text-xs text-slate-400 hover:text-rose-500 ml-auto flex items-center gap-1 cursor-pointer"
                    title="Dismiss notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Dismiss</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
