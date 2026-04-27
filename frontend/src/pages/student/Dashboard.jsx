import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [myResults, setMyResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [examsRes, resultsRes] = await Promise.all([
        api.get('/exams'),
        api.get('/results/my'),
      ]);
      setExams(examsRes.data.data);
      setMyResults(resultsRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function startExam(examId) {
    try {
      const res = await api.post('/attempts/start', { examId });
      const { attemptId } = res.data.data;
      navigate(`/student/exam/${attemptId}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start exam');
    }
  }

  // Build a set of examIds that have been completed
  const completedExamIds = new Set(myResults.map(r => r.exam_id));

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><span>Loading...</span></div>;
  }

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <h1>Student Dashboard</h1>
        <p>View available exams and your past results</p>
      </div>

      {/* Available Exams */}
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>📋 Available Exams</h2>

      {exams.length === 0 ? (
        <div className="card-static" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No exams available at the moment. Check back later!</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px', marginBottom: 'var(--space-xl)' }}>
          {exams.map(exam => {
            const isCompleted = completedExamIds.has(exam.id);
            return (
              <div key={exam.id} className="card">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>{exam.title}</h3>
                {exam.description && (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '12px' }}>{exam.description}</p>
                )}
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <span className="badge badge-info">⏱ {exam.duration_minutes} min</span>
                  <span className="badge badge-info">📊 {exam.total_marks} marks</span>
                </div>
                {isCompleted ? (
                  <span className="badge badge-success" style={{ padding: '8px 16px' }}>✅ Completed</span>
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => startExam(exam.id)} id={`start-exam-${exam.id}`}>
                    Start Exam →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Past Results */}
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>📊 Your Results</h2>

      {myResults.length === 0 ? (
        <div className="card-static">
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <p>No results yet. Take an exam to see your scores!</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Correct</th>
                <th>Wrong</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {myResults.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.exam_title}</td>
                  <td>{r.score} / {r.total_marks}</td>
                  <td>{r.percentage}%</td>
                  <td style={{ color: 'var(--accent-green)' }}>{r.total_correct}</td>
                  <td style={{ color: 'var(--accent-red)' }}>{r.total_wrong}</td>
                  <td>
                    <span className={`badge ${r.percentage >= (r.pass_percentage || 40) ? 'badge-success' : 'badge-danger'}`}>
                      {r.percentage >= (r.pass_percentage || 40) ? 'Passed' : 'Failed'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/student/result/${r.attempt_id}`)}>
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
