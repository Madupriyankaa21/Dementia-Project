// Client-Side PDF Progress Report Generator for SmritiNER
// Generates standalone, printable and downloadable patient clinical reports.

import { RegisteredPatient, AssessmentRecord, GameSession } from '../../types/database';

export interface ReportGenerationParams {
  patient: RegisteredPatient;
  caregiverName: string;
  assessments: AssessmentRecord[];
  sessions: GameSession[];
}

export function generatePatientPDFReport(params: ReportGenerationParams): void {
  const { patient, caregiverName, assessments, sessions } = params;
  const latestAssessment = assessments[0] || null;
  const previousAssessment = assessments[1] || null;

  const totalSessions = sessions.length;
  const avgAccuracy = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + (s.correct_answers / (s.questions_attempted || 1)) * 100, 0) / totalSessions)
    : 0;
  const avgResponseTime = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + (s.average_response_time_ms || 3500), 0) / totalSessions)
    : 0;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download/print the patient PDF report.');
    return;
  }

  const reportDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Cognitive_Report_${patient.patient_id}_${patient.full_name.replace(/\s+/g, '_')}</title>
      <style>
        @page {
          size: A4;
          margin: 1.5cm;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #1e293b;
          line-height: 1.5;
          margin: 0;
          padding: 24px;
          background: #ffffff;
        }
        .header {
          border-bottom: 3px solid #0f766e;
          padding-bottom: 16px;
          margin-bottom: 24px;
        }
        .project-title {
          font-size: 20px;
          font-weight: 800;
          color: #0f766e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0;
        }
        .sub-title {
          font-size: 13px;
          color: #64748b;
          margin-top: 4px;
        }
        .meta-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 24px;
        }
        .meta-item {
          font-size: 13px;
        }
        .meta-label {
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          font-size: 11px;
        }
        .meta-value {
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
        }
        h2 {
          font-size: 16px;
          font-weight: 700;
          color: #0f766e;
          border-bottom: 1px solid #cbd5e1;
          padding-bottom: 6px;
          margin-top: 24px;
          margin-bottom: 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
          font-size: 13px;
        }
        th {
          background-color: #f1f5f9;
          color: #334155;
          text-align: left;
          padding: 10px;
          font-weight: 700;
          border: 1px solid #cbd5e1;
        }
        td {
          padding: 9px 10px;
          border: 1px solid #e2e8f0;
        }
        .score-pill {
          display: inline-block;
          padding: 3px 8px;
          border-radius: 9999px;
          font-weight: 700;
          font-size: 12px;
          background-color: #ccfbf1;
          color: #0f766e;
        }
        .disclaimer {
          margin-top: 32px;
          padding: 12px;
          border: 1px dashed #cbd5e1;
          border-radius: 8px;
          background: #fcfcfc;
          font-size: 11px;
          color: #64748b;
          line-height: 1.4;
        }
        .print-btn-bar {
          margin-bottom: 20px;
          text-align: right;
        }
        .btn-print {
          background-color: #0f766e;
          color: white;
          padding: 8px 16px;
          border-radius: 6px;
          border: none;
          font-weight: bold;
          cursor: pointer;
        }
        @media print {
          .print-btn-bar {
            display: none;
          }
          body {
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="print-btn-bar">
        <button class="btn-print" onclick="window.print()">Save / Print as PDF</button>
      </div>

      <div class="header">
        <h1 class="project-title">CogniCare — Patient Clinical Progress Report</h1>
        <p class="sub-title">AI-Powered Cognitive Companion and Memory Assistance Platform for Elderly People with Dementia</p>
      </div>

      <div class="meta-grid">
        <div class="meta-item">
          <div class="meta-label">Patient Name</div>
          <div class="meta-value">${patient.full_name}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Unique Patient ID</div>
          <div class="meta-value" style="font-family: monospace;">${patient.patient_id}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Age & Gender</div>
          <div class="meta-value">${patient.age} years · ${patient.gender}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Emergency Contact</div>
          <div class="meta-value">${patient.emergency_contact}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Report Generated By</div>
          <div class="meta-value">${caregiverName}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Generation Timestamp</div>
          <div class="meta-value">${reportDate}</div>
        </div>
      </div>

      <h2>1. Cognitive Assessment Summary</h2>
      ${latestAssessment ? `
        <table>
          <thead>
            <tr>
              <th>Evaluation Metric</th>
              <th>Latest Attempt (${new Date(latestAssessment.assessment_date).toLocaleDateString()})</th>
              <th>Previous Attempt (${previousAssessment ? new Date(previousAssessment.assessment_date).toLocaleDateString() : 'Baseline'})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Total Assessment Score</strong></td>
              <td><span class="score-pill">${latestAssessment.total_score} / 10 (${latestAssessment.percentage}%)</span></td>
              <td>${previousAssessment ? `${previousAssessment.total_score} / 10 (${previousAssessment.percentage}%)` : '—'}</td>
            </tr>
            <tr>
              <td>Memory Recall Score</td>
              <td>${latestAssessment.memory_score}%</td>
              <td>${previousAssessment ? `${previousAssessment.memory_score}%` : '—'}</td>
            </tr>
            <tr>
              <td>Attention & Concentration</td>
              <td>${latestAssessment.attention_score}%</td>
              <td>${previousAssessment ? `${previousAssessment.attention_score}%` : '—'}</td>
            </tr>
            <tr>
              <td>Everyday Recognition</td>
              <td>${latestAssessment.recognition_score}%</td>
              <td>${previousAssessment ? `${previousAssessment.recognition_score}%` : '—'}</td>
            </tr>
            <tr>
              <td>Problem-Solving Ability</td>
              <td>${latestAssessment.problem_solving_score}%</td>
              <td>${previousAssessment ? `${previousAssessment.problem_solving_score}%` : '—'}</td>
            </tr>
            <tr>
              <td>Logical Thinking</td>
              <td>${latestAssessment.logical_thinking_score}%</td>
              <td>${previousAssessment ? `${previousAssessment.logical_thinking_score}%` : '—'}</td>
            </tr>
          </tbody>
        </table>
      ` : '<p style="color: #64748b; font-style: italic;">No cognitive assessment records available yet for this patient.</p>'}

      <h2>2. Cognitive Game Playing & Telemetry History</h2>
      ${sessions.length > 0 ? `
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Game Activity</th>
              <th>Accuracy</th>
              <th>Completion</th>
              <th>Avg Response Time</th>
            </tr>
          </thead>
          <tbody>
            ${sessions.slice(0, 8).map(s => `
              <tr>
                <td>${new Date(s.started_at).toLocaleDateString()}</td>
                <td style="text-transform: capitalize;">${s.game_id.replace('-', ' ')}</td>
                <td>${Math.round((s.correct_answers / (s.questions_attempted || 1)) * 100)}%</td>
                <td>${s.completion_rate}%</td>
                <td>${((s.average_response_time_ms || 3200) / 1000).toFixed(1)}s</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="font-size: 13px; color: #475569; margin-bottom: 16px;">
          <strong>Historical Summary:</strong> Total Sessions: ${totalSessions} · Average Accuracy: ${avgAccuracy}% · Average Speed: ${(avgResponseTime / 1000).toFixed(1)}s per response.
        </div>
      ` : '<p style="color: #64748b; font-style: italic;">No cognitive game session logs recorded yet for this patient.</p>'}

      <div class="disclaimer">
        <strong>Confidential Medical Informatics Disclaimer:</strong>
        This report is generated strictly from persisted application telemetry (assessment answers, response times, and game completion records) under DPDP Act 2023 access controls. It is intended solely for caregiver monitoring and personalized activity planning, and does not constitute a clinical neurological diagnosis or measure of disease staging.
      </div>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

