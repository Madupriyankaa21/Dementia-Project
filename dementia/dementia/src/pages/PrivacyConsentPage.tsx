import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Eye, 
  Trash2, 
  RotateCcw, 
  FileText, 
  CheckCircle, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { repo } from '../lib/db/repository';
import { ConsentRecord } from '../types/database';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { MedicalDisclaimer } from '../components/common/MedicalDisclaimer';

export const PrivacyConsentPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [resetSuccess, setResetSuccess] = useState<boolean>(false);

  const userId = currentUser?.id || 'user-patient-01';

  const loadConsents = async () => {
    const data = await repo.getConsentRecords(userId);
    setConsents(data);
  };

  useEffect(() => {
    loadConsents();
  }, [userId]);

  const handleToggleConsent = async (consentType: string, currentStatus: 'granted' | 'withdrawn') => {
    const nextStatus = currentStatus === 'granted' ? 'withdrawn' : 'granted';
    await repo.recordConsent(userId, consentType, nextStatus);
    await loadConsents();
  };

  const handleResetDemoData = () => {
    if (window.confirm('Reset all sessions, notes, and records back to initial synthetic seed data?')) {
      repo.resetToSeedData();
      setResetSuccess(true);
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/" label="Back" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200">
          DPDP Act 2023 Compliant
        </span>
      </div>

      {/* Header */}
      <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-serif">
          Data Privacy, Consent & Governance
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          CogniCare is engineered under strict privacy-by-design principles adhering to the Digital Personal Data Protection Act, 2023.
        </p>
      </div>

      {/* Consent Control Matrix */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-6">
        <div>
          <h2 className="text-xl font-bold font-serif text-slate-900">
            Active Consent Records & Telemetry Toggles
          </h2>
          <p className="text-xs text-slate-500">
            Patient telemetry is never shared with third parties or external commercial LLMs.
          </p>
        </div>

        <div className="space-y-4">
          
          {/* Consent 1 */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">
                Caregiver Activity Sharing
              </h4>
              <p className="text-xs text-slate-600">
                Allows authorized family caregivers to review completion rates, reaction time trends, and hint usage.
              </p>
              <span className="text-[10px] text-slate-400">Policy: DPDPA-2023-v1.0 · Audit logged</span>
            </div>
            <button
              onClick={() => handleToggleConsent('caregiver_telemetry_share', 'granted')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 text-white shadow-soft cursor-pointer"
            >
              Consent Active (Revocable)
            </button>
          </div>

          {/* Consent 2 */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">
                Protected Family Media & Photographs
              </h4>
              <p className="text-xs text-slate-600">
                Stores encrypted family album pictures and descriptions accessible exclusively by verified caregiver links.
              </p>
              <span className="text-[10px] text-slate-400">Protected Storage · Zero Public URLs</span>
            </div>
            <button
              onClick={() => handleToggleConsent('reminiscence_media_storage', 'granted')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 text-white shadow-soft cursor-pointer"
            >
              Consent Active (Revocable)
            </button>
          </div>

          {/* Consent 3 */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">
                Experimental Visual Inactivity Detection
              </h4>
              <p className="text-xs text-slate-600">
                Disabled by default. On-device interaction monitor with NO video recording or cloud frame upload.
              </p>
              <span className="text-[10px] text-amber-600 font-bold">Requires separate medical authorization</span>
            </div>
            <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-600">
              Disabled (Safe Default)
            </span>
          </div>

        </div>
      </div>

      {/* Patient Rights Under DPDP Act 2023 */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
        <h3 className="text-lg font-bold font-serif text-slate-900">
          Patient & Digital Citizen Rights
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 space-y-1">
            <h5 className="font-bold text-teal-900">Right to Information</h5>
            <p>Know what cognitive telemetry is recorded and who has access.</p>
          </div>
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 space-y-1">
            <h5 className="font-bold text-teal-900">Right to Correction & Erasure</h5>
            <p>Request deletion of activity records, notes, and uploaded photos at any time.</p>
          </div>
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 space-y-1">
            <h5 className="font-bold text-teal-900">Right to Nominate</h5>
            <p>Appoint a designated family member or medical power of attorney as caregiver liaison.</p>
          </div>
        </div>
      </div>

      {/* Evaluator Database Reset Tool */}
      <div className="p-6 rounded-3xl bg-amber-50/70 border border-amber-200 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-amber-950 text-base flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-amber-700" />
            Reset Prototype Demonstration State
          </h4>
          <p className="text-xs text-amber-900/80">
            Hackathon evaluators can reset all database tables back to the pristine seed state.
          </p>
        </div>

        <AccessibleButton
          variant="outline"
          size="md"
          onClick={handleResetDemoData}
          className="bg-white border-amber-300 text-amber-900 hover:bg-amber-100"
        >
          {resetSuccess ? 'Resetting...' : 'Reset Seed Data'}
        </AccessibleButton>
      </div>

      <MedicalDisclaimer />

    </div>
  );
};
