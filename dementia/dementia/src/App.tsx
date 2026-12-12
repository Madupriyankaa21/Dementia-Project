import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SyncProvider } from './context/SyncContext';

import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { NotificationBanner } from './components/common/NotificationBanner';
import { OfflineBanner } from './components/common/OfflineBanner';
import { FloatingRobotAssistant } from './components/common/FloatingRobotAssistant';

import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PatientPortal } from './pages/PatientPortal';
import { CaregiverPortal } from './pages/CaregiverPortal';
import { PatientDetailsPage } from './pages/PatientDetailsPage';
import { GamePlayPage } from './pages/GamePlayPage';
import { CulturalLibraryPage } from './pages/CulturalLibraryPage';
import { PrivacyConsentPage } from './pages/PrivacyConsentPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { MyMemoriesPage } from './pages/MyMemoriesPage';
import { ProgressReportsPage } from './pages/ProgressReportsPage';
import { CaregiverAuthPage } from './pages/CaregiverAuthPage';
import { NortheastHeritagePage } from './pages/NortheastHeritagePage';
import { HeritageDetailPage } from './pages/HeritageDetailPage';
import { RemindersPage } from './pages/RemindersPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PhysicalExerciseTherapyPage } from './pages/PhysicalExerciseTherapyPage';

// Route Guards
const PatientRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { currentUser, role } = useAuth();
  if (!currentUser) return <Navigate to="/auth" replace />;
  // Caregivers must NOT have access to patient cognitive games, assessments, or gameplay
  if (role === 'caregiver') {
    return <Navigate to="/caregiver" replace />;
  }
  return children;
};

const CaregiverRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { currentUser, role } = useAuth();
  if (!currentUser) return <Navigate to="/caregiver/auth" replace />;
  if (role !== 'caregiver') return <Navigate to="/patient" replace />;
  return children;
};

const AuthenticatedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/auth" replace />;
  return children;
};

const AppContent: React.FC = () => {
  const { currentUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      <OfflineBanner />

      {/* When user is authenticated: Render Vertical Left Sidebar (No duplicate horizontal bar) */}
      {currentUser ? (
        <>
          <Sidebar
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
          />
          <NotificationBanner />
        </>
      ) : (
        /* When on public landing/login pages: Render minimal public top header */
        <Navbar />
      )}

      {/* Main content with responsive left margin to prevent overlapping */}
      <main
        className={`flex-1 transition-[margin] duration-300 ${
          currentUser
            ? collapsed
              ? 'lg:ml-20 pt-16 lg:pt-0'
              : 'lg:ml-64 pt-16 lg:pt-0'
            : ''
        }`}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/caregiver/auth" element={<CaregiverAuthPage />} />
          <Route path="/caregiver/login" element={<Navigate to="/caregiver/auth" replace />} />
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* Patient Routes */}
          <Route path="/patient" element={<PatientRoute><PatientPortal /></PatientRoute>} />
          <Route path="/assessment" element={<PatientRoute><AssessmentPage /></PatientRoute>} />
          <Route path="/memories" element={<PatientRoute><MyMemoriesPage /></PatientRoute>} />
          <Route path="/reports" element={<PatientRoute><ProgressReportsPage /></PatientRoute>} />
          <Route path="/play/:gameId" element={<PatientRoute><GamePlayPage /></PatientRoute>} />
          <Route path="/exercise" element={<PatientRoute><PhysicalExerciseTherapyPage /></PatientRoute>} />

          {/* Caregiver Routes */}
          <Route path="/caregiver" element={<CaregiverRoute><CaregiverPortal /></CaregiverRoute>} />
          <Route path="/caregiver/patient/:id" element={<CaregiverRoute><PatientDetailsPage /></CaregiverRoute>} />

          {/* Shared Authenticated Routes */}
          <Route path="/heritage" element={<NortheastHeritagePage />} />
          <Route path="/heritage/:stateId" element={<HeritageDetailPage />} />
          <Route path="/reminders" element={<AuthenticatedRoute><RemindersPage /></AuthenticatedRoute>} />
          <Route path="/notifications" element={<AuthenticatedRoute><NotificationsPage /></AuthenticatedRoute>} />

          {/* Public / General Pages */}
          <Route path="/cultural-library" element={<CulturalLibraryPage />} />
          <Route path="/privacy-consent" element={<PrivacyConsentPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Floating AI Robot Assistant (Visible across authenticated application pages) */}
      <FloatingRobotAssistant />

      {/* Minimalist Footer with matching sidebar offset */}
      <footer
        className={`py-6 border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/80 text-center text-xs text-slate-500 dark:text-slate-400 transition-[margin] duration-300 ${
          currentUser ? (collapsed ? 'lg:ml-20' : 'lg:ml-64') : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © 2026 CogniCare · Smart India Hackathon SIH26003 Dementia Care Initiative
          </p>
          <p className="text-teal-700 dark:text-teal-400 font-medium">
            AI-Powered Cognitive Companion & Memory Assistance Platform
          </p>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        <SyncProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </SyncProvider>
      </AuthProvider>
    </AccessibilityProvider>
  );
};

export default App;
