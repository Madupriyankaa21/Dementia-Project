import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Brain,
  Heart,
  Compass,
  FileBarChart,
  BookOpen,
  CalendarClock,
  Bell,
  Languages,
  Sun,
  Moon,
  Eye,
  Volume2,
  VolumeX,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Sliders,
  ShieldCheck,
  Check,
  Sparkles,
  Activity
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { languageNames, SupportedLanguage } from '../../lib/i18n';
import { repo } from '../../lib/db/repository';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean | ((prev: boolean) => boolean)) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen
}) => {
  const {
    textSize,
    setTextSize,
    highContrast,
    toggleHighContrast,
    darkMode,
    toggleDarkMode,
    audioGuidance,
    toggleAudioGuidance,
    language,
    setLanguage,
    t
  } = useAccessibility();

  const { currentUser, role, registeredPatient, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showLangModal, setShowLangModal] = useState<boolean>(false);
  const [showA11yModal, setShowA11yModal] = useState<boolean>(false);

  // Fetch unread notification count
  const refreshUnreadCount = async () => {
    if (!currentUser) return;
    try {
      const patientId = registeredPatient?.patient_id;
      const count = await repo.getUnreadNotificationCount(currentUser.id, patientId, role || undefined);
      setUnreadCount(count);
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    refreshUnreadCount();
    const interval = setInterval(refreshUnreadCount, 10000);
    return () => clearInterval(interval);
  }, [currentUser, registeredPatient, role, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const closeMobile = () => {
    setMobileOpen(false);
  };

  // Determine active route
  const isActive = (path: string) => {
    if (path === '/patient' || path === '/caregiver') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  // 14 vertically arranged navigation items specification
  const isPatient = role === 'patient';
  const isCaregiver = role === 'caregiver';

  const patientName = registeredPatient?.full_name || currentUser?.display_name || 'Patient';
  const caregiverName = currentUser?.display_name || 'Caregiver';
  const displayName = isPatient ? patientName : caregiverName;
  const userRoleBadge = isPatient ? 'Patient' : 'Caregiver';

  return (
    <>
      {/* Mobile Top Bar (Visible only on mobile devices < 1024px) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open Navigation Sidebar"
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-700 to-teal-500 flex items-center justify-center p-1.5 shadow-soft">
              <img src="/logo.svg" alt="CogniCare" className="w-full h-full object-contain" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white font-serif">
              Cogni<span className="text-teal-600 dark:text-teal-400">Care</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Notification Bell */}
          <Link
            to="/notifications"
            className="relative p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Notifications"
          >
            <Bell className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white min-w-[16px] text-center leading-none animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
          {/* Dark Mode */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-700 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Toggle Dark Mode"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Backdrop Overlay for Mobile Drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* ===================== VERTICAL LEFT SIDEBAR ===================== */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col transition-all duration-300 ease-in-out border-r shadow-card ${
          highContrast
            ? 'bg-white dark:bg-black border-black dark:border-white text-black dark:text-white'
            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
        } ${
          // Desktop & Tablet width handling
          collapsed ? 'w-20' : 'w-64'
        } ${
          // Mobile drawer slide-in handling
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Sidebar Navigation"
      >
        {/* ================= Item 1: CogniCare Logo and Website Name ================= */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <Link
            to={isCaregiver ? '/caregiver' : '/patient'}
            onClick={closeMobile}
            className="flex items-center gap-3 overflow-hidden group cursor-pointer focus:outline-none"
            title="CogniCare Home"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-700 to-teal-500 flex items-center justify-center p-2 shadow-soft group-hover:scale-105 transition-transform shrink-0">
              <img src="/logo.svg" alt="CogniCare Logo" className="w-full h-full object-contain" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white font-serif">
                    Cogni<span className="text-teal-600 dark:text-teal-400">Care</span>
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
                    SIH26003
                  </span>
                </div>
                <p className="text-[11px] text-teal-700 dark:text-teal-400 font-medium truncate">
                  AI Cognitive Companion
                </p>
              </div>
            )}
          </Link>

          {/* Desktop/Tablet Collapse Toggle Button */}
          <button
            onClick={() => setCollapsed(prev => !prev)}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className="hidden lg:flex p-1.5 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close Sidebar"
            className="lg:hidden p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1.5">
          {/* ================= Item 2: Dashboard ================= */}
          <Link
            to={isCaregiver ? '/caregiver' : '/patient'}
            onClick={closeMobile}
            title={collapsed ? t.nav.dashboard : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
              isActive(isCaregiver ? '/caregiver' : '/patient') && !location.pathname.startsWith('/caregiver/patient')
                ? 'bg-teal-600 text-white shadow-soft font-bold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" />
            {!collapsed && <span className="truncate">{t.nav.dashboard}</span>}
          </Link>

          {/* ================= Item 3: Assessment ================= */}
          {isPatient && (
            <Link
              to="/assessment"
              onClick={closeMobile}
              title={collapsed ? t.nav.assessment : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/assessment')
                  ? 'bg-teal-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
              }`}
            >
              <Brain className="w-5 h-5 shrink-0 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">{t.nav.assessment}</span>}
            </Link>
          )}

          {/* ================= Item 4: My Memories ================= */}
          {isPatient ? (
            <Link
              to="/memories"
              onClick={closeMobile}
              title={collapsed ? t.nav.memories : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/memories')
                  ? 'bg-rose-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <Heart className="w-5 h-5 shrink-0 text-rose-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">{t.nav.memories}</span>}
            </Link>
          ) : (
            <Link
              to="/caregiver"
              onClick={closeMobile}
              title={collapsed ? 'Caregiver Memories Management' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                location.pathname === '/caregiver' && location.search.includes('memories')
                  ? 'bg-rose-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <Heart className="w-5 h-5 shrink-0 text-rose-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">Manage Memories</span>}
            </Link>
          )}

          {/* ================= Physical Exercise Therapy ================= */}
          {isPatient ? (
            <Link
              to="/exercise"
              onClick={closeMobile}
              title={collapsed ? 'Physical Exercise Therapy' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/exercise')
                  ? 'bg-emerald-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-emerald-600 dark:hover:text-emerald-400'
              }`}
            >
              <Activity className="w-5 h-5 shrink-0 text-emerald-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">Exercise Therapy</span>}
            </Link>
          ) : (
            <Link
              to="/caregiver?tab=exercise"
              onClick={closeMobile}
              title={collapsed ? 'Exercise Therapy Management' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                location.pathname === '/caregiver' && location.search.includes('exercise')
                  ? 'bg-emerald-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-emerald-600 dark:hover:text-emerald-400'
              }`}
            >
              <Activity className="w-5 h-5 shrink-0 text-emerald-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">Exercise Plans</span>}
            </Link>
          )}

          {/* ================= Item 5: Explore Northeast Heritage (Patients Only) ================= */}
          {isPatient && (
            <Link
              to="/heritage"
              onClick={closeMobile}
              title={collapsed ? t.nav.heritage : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/heritage')
                  ? 'bg-amber-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-amber-600 dark:hover:text-amber-400'
              }`}
            >
              <Compass className="w-5 h-5 shrink-0 text-amber-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">{t.nav.heritage}</span>}
            </Link>
          )}

          {/* ================= Item 6: Reports ================= */}
          {isPatient ? (
            <Link
              to="/reports"
              onClick={closeMobile}
              title={collapsed ? t.nav.reports : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/reports')
                  ? 'bg-teal-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
              }`}
            >
              <Sparkles className="w-5 h-5 shrink-0 text-teal-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">{t.nav.reports}</span>}
            </Link>
          ) : (
            <Link
              to="/caregiver"
              onClick={closeMobile}
              title={collapsed ? 'Patient Analytics & Reports' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/caregiver/patient')
                  ? 'bg-teal-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
              }`}
            >
              <FileBarChart className="w-5 h-5 shrink-0 text-teal-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">Patient Reports</span>}
            </Link>
          )}

          {/* ================= Item 7: Library (Patients Only) ================= */}
          {isPatient && (
            <Link
              to="/cultural-library"
              onClick={closeMobile}
              title={collapsed ? t.nav.library : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
                isActive('/cultural-library')
                  ? 'bg-teal-600 text-white shadow-soft font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
              }`}
            >
              <BookOpen className="w-5 h-5 shrink-0 text-slate-500 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">{t.nav.library}</span>}
            </Link>
          )}

          {/* ================= Item 8: Reminders ================= */}
          <Link
            to="/reminders"
            onClick={closeMobile}
            title={collapsed ? (isCaregiver ? 'Manage Reminders' : 'Daily Routine & Reminders') : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
              isActive('/reminders')
                ? 'bg-teal-600 text-white shadow-soft font-bold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
            }`}
          >
            <CalendarClock className="w-5 h-5 shrink-0 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform" />
            {!collapsed && (
              <span className="truncate">
                {isCaregiver ? 'Manage Reminders' : 'Daily Reminders'}
              </span>
            )}
          </Link>

          {/* ================= Item 9: Notifications ================= */}
          <Link
            to="/notifications"
            onClick={closeMobile}
            title={collapsed ? `Notifications (${unreadCount} unread)` : undefined}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group cursor-pointer ${
              isActive('/notifications')
                ? 'bg-teal-600 text-white shadow-soft font-bold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <div className="relative shrink-0">
                <Bell className="w-5 h-5 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform" />
                {unreadCount > 0 && collapsed && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-600 rounded-full animate-ping" />
                )}
              </div>
              {!collapsed && <span className="truncate">Notifications</span>}
            </div>

            {!collapsed && unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white shadow-xs">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* Divider */}
          <div className="pt-2 pb-1">
            <div className="border-t border-slate-100 dark:border-slate-800" />
          </div>

          {/* ================= Item 10: Language Settings ================= */}
          <button
            onClick={() => setShowLangModal(true)}
            title={collapsed ? `Language: ${languageNames[language]?.label || 'English'}` : undefined}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3 truncate">
              <Languages className="w-5 h-5 shrink-0 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">Language Settings</span>}
            </div>
            {!collapsed && (
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300 px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 truncate max-w-[80px]">
                {languageNames[language]?.nativeName || 'English'}
              </span>
            )}
          </button>

          {/* ================= Item 11: Dark Mode Toggle ================= */}
          <button
            onClick={toggleDarkMode}
            title={collapsed ? (darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode') : undefined}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3 truncate">
              {darkMode ? (
                <Sun className="w-5 h-5 shrink-0 text-amber-400 group-hover:rotate-45 transition-transform" />
              ) : (
                <Moon className="w-5 h-5 shrink-0 text-slate-600 group-hover:scale-105 transition-transform" />
              )}
              {!collapsed && (
                <span className="truncate">
                  {darkMode ? 'Light Mode' : 'Dark Mode'}
                </span>
              )}
            </div>
            {!collapsed && (
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {darkMode ? 'ON' : 'OFF'}
              </span>
            )}
          </button>

          {/* ================= Item 12: Accessibility Settings ================= */}
          <button
            onClick={() => setShowA11yModal(true)}
            title={collapsed ? 'Accessibility Settings' : undefined}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-teal-700 dark:hover:text-teal-400 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3 truncate">
              <Sliders className="w-5 h-5 shrink-0 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform" />
              {!collapsed && <span className="truncate">Accessibility</span>}
            </div>
            {!collapsed && (
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300 px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60">
                {textSize.toUpperCase()}
              </span>
            )}
          </button>
        </div>

        {/* Footer Section with User Profile and Logout */}
        <div className="border-t border-slate-100 dark:border-slate-800 p-2 space-y-1.5 shrink-0 bg-slate-50/60 dark:bg-slate-900/60">
          {/* ================= Item 13: User Profile ================= */}
          <div
            title={collapsed ? `${displayName} (${userRoleBadge})` : undefined}
            className="flex items-center gap-3 p-2 rounded-xl text-slate-800 dark:text-slate-200"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-sm uppercase shrink-0 shadow-soft">
              {displayName.charAt(0)}
            </div>
            {!collapsed && (
              <div className="truncate flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {displayName}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    {userRoleBadge}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate">
                    {registeredPatient?.patient_id || currentUser?.id || ''}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ================= Item 14: Logout ================= */}
          <button
            onClick={handleLogout}
            title={collapsed ? t.common.signOut : undefined}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors group cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0 group-hover:-translate-x-0.5 transition-transform" />
            {!collapsed && <span className="truncate font-bold">{t.common.signOut}</span>}
          </button>
        </div>
      </aside>

      {/* ===================== LANGUAGE SELECTOR MODAL ===================== */}
      {showLangModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-dialog p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300">
                  <Languages className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    Choose Regional Language
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    All 10 Regional & Northeast Languages
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLangModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-1.5 max-h-[60vh] overflow-y-auto">
              {(Object.keys(languageNames) as SupportedLanguage[]).map(key => {
                const item = languageNames[key];
                const isSelected = language === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      setLanguage(key);
                      setShowLangModal(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 text-white shadow-soft font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">{item.nativeName} ({item.label})</div>
                      <div className={`text-xs ${isSelected ? 'text-teal-100' : 'text-slate-400'}`}>
                        {item.region}
                      </div>
                    </div>
                    {isSelected && <Check className="w-5 h-5" />}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-right">
              <button
                onClick={() => setShowLangModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== ACCESSIBILITY SETTINGS MODAL ===================== */}
      {showA11yModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-dialog p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    Accessibility Settings
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Elderly-Friendly Comfort & Contrast
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowA11yModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              {/* Text Size Control */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Text Size (আখৰৰ আকাৰ)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTextSize('normal')}
                    className={`py-2 px-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                      textSize === 'normal'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-soft'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    A (Default)
                  </button>
                  <button
                    onClick={() => setTextSize('large')}
                    className={`py-2 px-3 rounded-xl border text-base font-bold transition-all cursor-pointer ${
                      textSize === 'large'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-soft'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    A+ (Large)
                  </button>
                  <button
                    onClick={() => setTextSize('xlarge')}
                    className={`py-2 px-3 rounded-xl border text-lg font-bold transition-all cursor-pointer ${
                      textSize === 'xlarge'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-soft'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    A++ (X-Large)
                  </button>
                </div>
              </div>

              {/* High Contrast Mode */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-slate-700 dark:text-slate-200" />
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      High Contrast Mode
                    </div>
                    <div className="text-xs text-slate-500">
                      Maximum readability and sharp outlines
                    </div>
                  </div>
                </div>
                <button
                  onClick={toggleHighContrast}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                    highContrast ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      highContrast ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Voice Guidance */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  {audioGuidance ? (
                    <Volume2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  ) : (
                    <VolumeX className="w-5 h-5 text-slate-400" />
                  )}
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      Voice Guidance Audio
                    </div>
                    <div className="text-xs text-slate-500">
                      Spoken encouragement and instructions
                    </div>
                  </div>
                </div>
                <button
                  onClick={toggleAudioGuidance}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                    audioGuidance ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      audioGuidance ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-right">
              <button
                onClick={() => setShowA11yModal(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-teal-600 text-white hover:bg-teal-700 shadow-soft"
              >
                Apply & Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
