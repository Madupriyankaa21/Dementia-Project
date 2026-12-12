import React, { useState } from 'react';
import { 
  X, 
  UserPlus, 
  ShieldCheck, 
  Check, 
  Search
} from 'lucide-react';
import { Profile } from '../../types/database';
import { repo } from '../../lib/db/repository';
import { AccessibleButton } from '../common/AccessibleButton';

interface LinkPatientModalProps {
  caregiverUserId: string;
  onClose: () => void;
  onLinked: () => void;
}

export const LinkPatientModal: React.FC<LinkPatientModalProps> = ({
  caregiverUserId,
  onClose,
  onLinked,
}) => {
  const [patientIdInput, setPatientIdInput] = useState<string>('user-patient-03');
  const [relationship, setRelationship] = useState<string>('Community Nurse & Healthcare Liaison');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientIdInput.trim()) return;

    setIsLoading(true);
    try {
      await repo.linkPatient(caregiverUserId, patientIdInput.trim(), relationship);
      setSuccessMessage('Patient successfully linked! Permissions initialized.');
      setTimeout(() => {
        onLinked();
        onClose();
      }, 1000);
    } catch (e: any) {
      alert(e.message || 'Error linking patient');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 shadow-elderly p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-serif text-slate-900">
                Link Authorized Patient
              </h2>
              <p className="text-xs text-slate-500">
                Pair with informed consent under DPDP Act 2023
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMessage ? (
          <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-center font-bold flex items-center justify-center gap-2">
            <Check className="w-5 h-5 text-emerald-600" />
            {successMessage}
          </div>
        ) : (
          <form onSubmit={handleLink} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Patient Account ID / Selector
              </label>
              <select
                value={patientIdInput}
                onChange={(e) => setPatientIdInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-teal-500"
              >
                <option value="user-patient-01">Bhaben Baruah (user-patient-01)</option>
                <option value="user-patient-02">Areni Ao (user-patient-02)</option>
                <option value="user-patient-03">Tenzin Norbu (user-patient-03)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Caregiver Relationship
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-teal-500"
              >
                <option value="Daughter / Family Member">Daughter / Family Member</option>
                <option value="Son / Family Member">Son / Family Member</option>
                <option value="Spouse / Primary Caregiver">Spouse / Primary Caregiver</option>
                <option value="Geriatric Nurse / Attendant">Geriatric Nurse / Attendant</option>
                <option value="Community Healthcare Volunteer">Community Healthcare Volunteer</option>
                <option value="Medical Officer / Gerontologist">Medical Officer / Gerontologist</option>
              </select>
            </div>

            {/* Permission Grants */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                Default Granted Permissions
              </div>
              <p className="text-slate-600">
                ✓ View cognitive activity summaries & response times<br />
                ✓ Manage family memory cards & upload photos<br />
                ✓ Schedule medication & hydration reminders
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <AccessibleButton
                type="submit"
                variant="primary"
                size="md"
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? 'Linking...' : 'Confirm Link'}
              </AccessibleButton>
              <AccessibleButton
                type="button"
                variant="outline"
                size="md"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </AccessibleButton>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
