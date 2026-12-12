import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PictureMatchingGame } from '../components/games/PictureMatchingGame';
import { SequenceRecallGame } from '../components/games/SequenceRecallGame';
import { EverydayObjectIdentificationGame } from '../components/games/EverydayObjectIdentificationGame';
import { DailyRoutineArrangementGame } from '../components/games/DailyRoutineArrangementGame';
import { CulturalQuizGame } from '../components/games/CulturalQuizGame';
import { BackButton } from '../components/common/BackButton';

export const GamePlayPage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const patientUserId = currentUser?.id || 'user-patient-01';

  const handleExit = () => {
    navigate('/patient');
  };

  const renderGame = () => {
    switch (gameId) {
      case 'picture-matching':
        return <PictureMatchingGame patientUserId={patientUserId} onExit={handleExit} />;
      case 'sequence-recall':
        return <SequenceRecallGame patientUserId={patientUserId} onExit={handleExit} />;
      case 'object-identification':
      case 'object-recognition':
        return <EverydayObjectIdentificationGame patientUserId={patientUserId} onExit={handleExit} />;
      case 'routine-arrangement':
        return <DailyRoutineArrangementGame patientUserId={patientUserId} onExit={handleExit} />;
      case 'cultural-quiz':
        return <CulturalQuizGame patientUserId={patientUserId} onExit={handleExit} />;
      default:
        return (
          <div className="max-w-xl mx-auto p-12 text-center space-y-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Game Not Found</h2>
            <button
              onClick={handleExit}
              className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-bold cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className="space-y-2">
      <div className="max-w-5xl mx-auto px-4 pt-4">
        <BackButton fallbackPath="/patient" label="Back to Dashboard" />
      </div>
      {renderGame()}
    </div>
  );
};
