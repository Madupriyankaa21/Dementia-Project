import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Brain, 
  Clock, 
  Award, 
  Calendar, 
  CheckCircle2, 
  RotateCcw, 
  ArrowRight, 
  Heart, 
  Layers, 
  FileText,
  Volume2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { AssessmentRecord, GameSession, StoredGameRecommendation } from '../types/database';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';

export const ProgressReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, registeredPatient, activePatientId } = useAuth();
  const { highContrast, speak } = useAccessibility();

  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [recommendations, setRecommendations] = useState<StoredGameRecommendation[]>([]);

  const patientName = registeredPatient?.full_name || currentUser?.display_name || 'Elder Patient';
  const patientId = registeredPatient?.patient_id || activePatientId || 'PID-2026-001';

  const loadReportData = async () => {
    const asmts = await repo.getPatientAssessments(patientId);
    setAssessments(asmts);

    const user_id = registeredPatient?.user_id || currentUser?.id || 'user-patient-01';
    const sess = await repo.getPatientSessions(user_id);
    setSessions(sess);

    const recs = await repo.getPatientRecommendations(patientId);
    setRecommendations(recs);
  };

  useEffect(() => {
    loadReportData();
  }, [patientId]);

  const latestAssessment = assessments[0] || null;
  const previousAssessment = assessments[1] || null;

  // Comparison metrics
  const scoreDiff = latestAssessment && previousAssessment
    ? latestAssessment.percentage - previousAssessment.percentage
    : null;

  // Chart data for assessments over time
  const assessmentChartData = [...assessments].reverse().map((a, idx) => ({
    name: `Attempt ${idx + 1} (${new Date(a.assessment_date).toLocaleDateString([], { month: 'short', day: 'numeric' })})`,
    overall: a.percentage,
    memory: a.memory_score,
    attention: a.attention_score,
    recognition: a.recognition_score,
    problem_solving: a.problem_solving_score,
    logical_thinking: a.logical_thinking_score,
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/patient" label="Back to Dashboard" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200">
          CogniCare Clinical Reports
        </span>
      </div>

      {/* Top Banner */}
      <div className={`p-8 rounded-3xl border shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm text-teal-100">
              Progress & Cognitive Reports · {patientId}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif">
            Cognitive Progress & Assessment History
          </h1>
          <p className="text-sm sm:text-base text-teal-100/90 font-light max-w-2xl">
            Verified longitudinal engagement metrics for <strong>{patientName}</strong>. Derived strictly from persisted telemetry.
          </p>
        </div>

        <AccessibleButton
          variant="secondary"
          size="md"
          onClick={() => navigate('/assessment')}
          icon={<RotateCcw className="w-4 h-4" />}
          className="bg-white text-teal-900 hover:bg-teal-50"
        >
          Take New Assessment
        </AccessibleButton>
      </div>

      {/* Comparison Spotlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Card 1: Latest Assessment Score */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Latest Assessment Score
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-teal-900">
              {latestAssessment ? `${latestAssessment.percentage}%` : 'N/A'}
            </span>
            {scoreDiff !== null && (
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                scoreDiff >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {scoreDiff >= 0 ? `+${scoreDiff}% vs previous` : `${scoreDiff}% vs previous`}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600">
            Completed on {latestAssessment ? new Date(latestAssessment.assessment_date).toLocaleDateString() : 'Pending'}
          </p>
        </div>

        {/* Card 2: Previous Assessment Score */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Previous Assessment Score
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-700">
              {previousAssessment ? `${previousAssessment.percentage}%` : 'Baseline Only'}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            {previousAssessment ? `Recorded on ${new Date(previousAssessment.assessment_date).toLocaleDateString()}` : 'First assessment attempt completed'}
          </p>
        </div>

        {/* Card 3: Total Cognitive Games Played */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Game Sessions Completed
          </span>
          <div className="text-4xl font-extrabold text-amber-900">
            {sessions.length} Sessions
          </div>
          <p className="text-xs text-slate-600">
            Active visual pairing and sequence recall
          </p>
        </div>

      </div>

      {/* Assessment History Trend Chart */}
      {assessmentChartData.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 font-serif">
                Cognitive Assessment Score Trends
              </h3>
              <p className="text-xs text-slate-500">
                Tracking overall percentage across sequential assessment attempts.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              {assessments.length} Recorded Attempts
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={assessmentChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} unit="%" />
                <Tooltip
                  formatter={(value: any) => [`${value}%`, 'Score']}
                  contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0' }}
                />
                <Legend />
                <Line type="monotone" dataKey="overall" name="Overall Assessment %" stroke="#0f766e" strokeWidth={3} dot={{ r: 6 }} />
                <Line type="monotone" dataKey="memory" name="Memory Recall" stroke="#f59e0b" strokeWidth={2} />
                <Line type="monotone" dataKey="attention" name="Attention Focus" stroke="#8b5cf6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Category Breakdown Table */}
      {latestAssessment && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
          <h3 className="text-xl font-extrabold text-slate-900 font-serif flex items-center gap-2">
            <Layers className="w-5 h-5 text-teal-600" />
            Latest Category-Wise Performance
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {[
              { name: 'Memory', score: latestAssessment.memory_score, prev: previousAssessment?.memory_score },
              { name: 'Attention', score: latestAssessment.attention_score, prev: previousAssessment?.attention_score },
              { name: 'Recognition', score: latestAssessment.recognition_score, prev: previousAssessment?.recognition_score },
              { name: 'Problem-Solving', score: latestAssessment.problem_solving_score, prev: previousAssessment?.problem_solving_score },
              { name: 'Logical Thinking', score: latestAssessment.logical_thinking_score, prev: previousAssessment?.logical_thinking_score },
            ].map(cat => (
              <div key={cat.name} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">{cat.name}</p>
                <p className="text-3xl font-extrabold text-slate-900">{cat.score}%</p>
                {cat.prev !== undefined && (
                  <p className="text-xs text-slate-500">
                    Previous: {cat.prev}%
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Latest Recommended Games Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
        <h3 className="text-xl font-extrabold text-slate-900 font-serif">
          Currently Recommended Activities (Score-Aligned)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map(rec => (
            <div key={rec.recommendation_id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900">{rec.game_name}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                    {rec.difficulty_level}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {rec.recommendation_reason}
                </p>
              </div>

              <AccessibleButton
                variant="primary"
                size="md"
                onClick={() => navigate(`/play/${rec.game_id}`)}
                icon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto self-start"
              >
                Play Activity
              </AccessibleButton>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
