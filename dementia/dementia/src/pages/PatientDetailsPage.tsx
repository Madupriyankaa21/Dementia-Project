import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PatientAnalyticsView } from '../components/caregiver/PatientAnalyticsView';
import { BackButton } from '../components/common/BackButton';

export const PatientDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const patientId = id || 'user-patient-01';
  const caregiverUserId = currentUser?.id || 'user-caregiver-01';

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
      <BackButton fallbackPath="/caregiver" label="Back to Caregiver Portal" />
      <PatientAnalyticsView
        patientId={patientId}
        caregiverUserId={caregiverUserId}
        onBack={() => navigate('/caregiver')}
      />
    </div>
  );
};
