import React from 'react';
import { 
  User, 
  Brain, 
  Clock, 
  Activity, 
  ChevronRight, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Profile, PatientProfile, CaregiverPatientLink } from '../../types/database';
import { useAccessibility } from '../../context/AccessibilityContext';
import { formatTextForLanguage } from '../../lib/i18n/formatters';

interface PatientCardProps {
  patient: Profile;
  patientProfile: PatientProfile | null;
  link: CaregiverPatientLink;
  lastActive: string | null;
  totalSessions: number;
  completionRateAvg: number;
  onSelect: () => void;
}

export const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  patientProfile,
  link,
  lastActive,
  totalSessions,
  completionRateAvg,
  onSelect,
}) => {
  const { language: currentLang } = useAccessibility();
  const rawPreferredName = patientProfile?.preferred_name || patient.display_name;
  const preferredName = formatTextForLanguage(rawPreferredName, currentLang);
  const relationship = formatTextForLanguage(link.relationship, currentLang);
  const state = patientProfile?.cultural_preferences.state || 'Northeast India';
  const language = patient.preferred_language.toUpperCase();

  // Format last active time
  const formatTime = (ts: string | null) => {
    if (!ts) return 'No sessions yet';
    const date = new Date(ts);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      onClick={onSelect}
      className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft hover:shadow-card hover:border-teal-500 transition-all cursor-pointer flex flex-col justify-between group"
    >
      <div className="space-y-4">
        
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center font-bold text-xl font-serif flex-shrink-0 group-hover:scale-105 transition-transform">
              {preferredName.charAt(0)}
            </div>
            <div>
              <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 leading-snug group-hover:text-teal-700 transition-colors">
                {preferredName}
              </h3>
              <p className="text-xs font-semibold text-teal-800">
                {relationship}
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100/70 text-teal-800 border border-teal-200">
            {state}
          </span>
        </div>

        {/* Badges / Language & Onboarding */}
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
            Lang: {language}
          </span>
          {patientProfile?.onboarding_completed ? (
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Profile Configured
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-semibold flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Onboarding Pending
            </span>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-teal-600" />
            <span><strong>{totalSessions}</strong> Sessions</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-600" />
            <span><strong>{completionRateAvg}%</strong> Avg Acc</span>
          </div>
        </div>

      </div>

      {/* Footer Info */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Active: {formatTime(lastActive)}</span>
        </div>
        <span className="font-bold text-teal-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          Analytics <ChevronRight className="w-4 h-4" />
        </span>
      </div>

    </div>
  );
};
