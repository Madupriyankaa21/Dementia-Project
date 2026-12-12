import React, { useState, useEffect } from 'react';
import { CalendarClock, Users, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { repo } from '../lib/db/repository';
import { RegisteredPatient } from '../types/database';
import { PatientDailyRoutine } from '../components/patient/PatientDailyRoutine';
import { CaregiverReminderManagement } from '../components/caregiver/CaregiverReminderManagement';
import { BackButton } from '../components/common/BackButton';

export const RemindersPage: React.FC = () => {
  const { currentUser, role, registeredPatient } = useAuth();
  const [patients, setPatients] = useState<RegisteredPatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<RegisteredPatient | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const isCaregiver = role === 'caregiver';

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        if (isCaregiver) {
          const list = await repo.getRegisteredPatients();
          setPatients(list);
          if (list.length > 0) {
            setSelectedPatient(list[0]);
          }
        }
      } catch (err) {
        console.error('Failed loading reminder page data:', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [isCaregiver]);

  if (isCaregiver) {
    const caregiverId = currentUser?.id || 'CG-2026-001';

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <BackButton fallbackTo="/caregiver" label="Caregiver Portal" />
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
                  Caregiver Reminder Management
                </h1>
              </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 sm:ml-12">
              Create, edit, schedule, and track daily routines for your patients.
            </p>
          </div>

          {/* Patient Selector for Caregiver */}
          {patients.length > 1 && (
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <Users className="w-4 h-4 text-teal-600" />
              <label htmlFor="patient-select" className="text-xs font-bold text-slate-500">
                Patient:
              </label>
              <select
                id="patient-select"
                aria-label="Select Patient"
                value={selectedPatient?.patient_id || ''}
                onChange={e => {
                  const p = patients.find(pat => pat.patient_id === e.target.value);
                  if (p) setSelectedPatient(p);
                }}
                className="bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {patients.map(p => (
                  <option key={p.patient_id} value={p.patient_id}>
                    {p.full_name} ({p.patient_id})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="py-6">
          {selectedPatient ? (
            <CaregiverReminderManagement
              patient={selectedPatient}
              caregiverId={caregiverId}
            />
          ) : (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border text-center text-slate-500">
              No registered patients found. Please add or link a patient first.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Patient View
  const patientId = registeredPatient?.patient_id || currentUser?.id || 'PID-2026-001';
  const patientName = registeredPatient?.full_name || currentUser?.display_name || 'Bhaben Baruah';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div className="flex items-center gap-3">
          <BackButton fallbackTo="/patient" label="Dashboard" />
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
              Today's Routine & Reminders
            </h1>
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 sm:ml-12">
          Keep track of your medicines, meals, hydration, and doctor visits.
        </p>
      </div>

      <PatientDailyRoutine patientId={patientId} patientName={patientName} />
    </div>
  );
};
