import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Volume2, 
  VolumeX, 
  Eye, 
  Languages, 
  Home, 
  Heart, 
  Brain, 
  ShieldCheck, 
  Sparkles,
  BookOpen,
  Users,
  Compass,
  Sun,
  Moon,
  LogOut,
  User,
  ChevronDown
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { languageNames, SupportedLanguage } from '../../lib/i18n';

export const Navbar: React.FC = () => {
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

  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Identify public landing and login pages where top menu must be minimal and uncluttered
  const isPublicPage = 
    location.pathname === '/' || 
    location.pathname === '/auth' || 
    location.pathname === '/caregiver/auth' || 
    location.pathname === '/caregiver/login';

  const handleLanguageChange = (langKey: SupportedLanguage) => {
    setLanguage(langKey);
    setShowLangMenu(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`sticky top-0 z-40 w-full backdrop-blur-md transition-colors ${
      highContrast 
        ? 'bg-white dark:bg-black border-b-4 border-black dark:border-white text-black dark:text-white' 
        : 'bg-white/95 dark:bg-slate-950/95 border-b border-slate-200 dark:border-slate-800 shadow-xs'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Platform Name */}
          <Link to="/" className="flex items-center gap-3 group cursor-pointer focus:outline-none">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-700 to-teal-500 flex items-center justify-center p-2 shadow-soft group-hover:scale-105 transition-transform">
              <img src="/logo.svg" alt="CogniCare Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white font-serif">
                  Cogni<span className="text-teal-600 dark:text-teal-400">Care</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
                  SIH26003
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t.hero.badge}
              </p>
            </div>
          </Link>

          {/* ===================== AUTHENTICATED CENTER NAVIGATION (Hidden on Public Pages) ===================== */}
          {!isPublicPage && (
            <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
              {role === 'patient' ? (
                <>
                  <Link
                    to="/patient"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname === '/patient' 
                        ? 'bg-teal-600 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>{t.nav.dashboard}</span>
                  </Link>

                  <Link
                    to="/assessment"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname === '/assessment' 
                        ? 'bg-teal-600 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Brain className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>{t.nav.assessment}</span>
                  </Link>

                  <Link
                    to="/memories"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname === '/memories' 
                        ? 'bg-rose-600 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Heart className="w-4 h-4 text-rose-500" />
                    <span>{t.nav.memories}</span>
                  </Link>

                  <Link
                    to="/heritage/assam"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname.startsWith('/heritage') 
                        ? 'bg-amber-600 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Compass className="w-4 h-4 text-amber-500" />
                    <span>{t.nav.heritage}</span>
                  </Link>

                  <Link
                    to="/reports"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname === '/reports' 
                        ? 'bg-teal-600 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-teal-500" />
                    <span>{t.nav.reports}</span>
                  </Link>

                  <Link
                    to="/cultural-library"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname === '/cultural-library' 
                        ? 'bg-teal-600 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-slate-500" />
                    <span>{t.nav.library}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/caregiver"
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      location.pathname === '/caregiver' 
                        ? 'bg-teal-700 text-white shadow-sm' 
                        : 'text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <Users className="w-4 h-4 text-teal-400" />
                    <span>{t.nav.caregiverPortal}</span>
                  </Link>
                  <Link
                    to="/privacy-consent"
                    className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>DPDP Privacy</span>
                  </Link>
                </>
              )}
            </nav>
          )}

          {/* ===================== RIGHT CONTROLS ===================== */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Global Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Dark Mode"
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>

            {/* Centralized Global Language Selector (All 10 Languages) */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                title="Select Language"
              >
                <Languages className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span className="hidden sm:inline-block">{languageNames[language]?.label || 'English'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showLangMenu && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 shadow-card border border-slate-200 dark:border-slate-800 py-2 z-50 max-h-[80vh] overflow-y-auto animate-in fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select Website Language (10 Regional Languages)
                  </div>
                  {(Object.keys(languageNames) as SupportedLanguage[]).map(key => (
                    <button
                      key={key}
                      onClick={() => handleLanguageChange(key)}
                      className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                        language === key 
                          ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 font-bold' 
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div>
                        <div className="font-medium">{languageNames[key].nativeName}</div>
                        <div className="text-xs text-slate-400">{languageNames[key].region}</div>
                      </div>
                      {language === key && <span className="text-teal-600 font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Authenticated Controls: Font Sizing, High Contrast, Audio Guidance & Profile */}
            {!isPublicPage && (
              <>
                {/* Text Sizing Controls [A / A+ / A++] */}
                <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-900 rounded-xl p-1 border border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setTextSize('normal')}
                    aria-label="Normal text size"
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      textSize === 'normal' ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-200 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    A
                  </button>
                  <button
                    onClick={() => setTextSize('large')}
                    aria-label="Large text size"
                    className={`px-2.5 py-1 text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                      textSize === 'large' ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-200 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    A+
                  </button>
                  <button
                    onClick={() => setTextSize('xlarge')}
                    aria-label="Extra large text size"
                    className={`px-2.5 py-1 text-base font-bold rounded-lg transition-colors cursor-pointer ${
                      textSize === 'xlarge' ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-200 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    A++
                  </button>
                </div>

                {/* High Contrast Mode Toggle */}
                <button
                  onClick={toggleHighContrast}
                  title={highContrast ? "Standard Contrast" : "High Contrast Mode"}
                  aria-label="Toggle High Contrast"
                  className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    highContrast 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Eye className="w-5 h-5" />
                </button>

                {/* Audio Voice Guidance Toggle */}
                <button
                  onClick={toggleAudioGuidance}
                  title={audioGuidance ? "Voice Guidance Active" : "Voice Guidance Muted"}
                  aria-label="Toggle Voice Guidance"
                  className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    audioGuidance 
                      ? 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border-teal-300 dark:border-teal-700' 
                      : 'bg-white dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {audioGuidance ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </button>

                {/* Logged In User Avatar & Logout Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-xs uppercase">
                      {currentUser?.display_name?.charAt(0) || 'U'}
                    </div>
                    <span className="hidden xl:inline-block text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">
                      {registeredPatient?.full_name || currentUser?.display_name || 'User'}
                    </span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-card border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {registeredPatient?.full_name || currentUser?.display_name}
                        </p>
                        <p className="text-[11px] text-teal-600 dark:text-teal-400 uppercase font-semibold">
                          Role: {role}
                        </p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 font-semibold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t.common.signOut}</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Public Page Quick Navigation Buttons */}
            {isPublicPage && location.pathname !== '/' && (
              <Link
                to="/"
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {t.common.home}
              </Link>
            )}

            {isPublicPage && location.pathname === '/' && (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-soft transition-colors"
                >
                  {t.hero.enterPatientPortal}
                </Link>
                <Link
                  to="/caregiver/auth"
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {t.hero.caregiverLogin}
                </Link>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
