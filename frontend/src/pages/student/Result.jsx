import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function Result() {
  const { attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, [attemptId]);

  async function loadResult() {
    try {
      const res = await api.get(`/results/attempt/${attemptId}`);
      setResult(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="loading-container" style={{ minHeight: '60vh' }}><div className="spinner" /><span>Loading result...</span></div>;
  }

  if (!result) {
    return (
      <div className="page-container">
        <div className="card-static">
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <p>Result not found. The exam may not have been submitted yet.</p>
            <Link to="/student" className="btn btn-primary" style={{ marginTop: '16px' }}>Back to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const passed = result.percentage >= (result.pass_percentage || 40);

  return (
    <div className="page-container fade-in">
      <div className="page-header" style={{ textAlign: 'center' }}>
        <h1>Exam Result</h1>
        <p>{result.exam_title}</p>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {/* Score Circle */}
        <div className="card-static" style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
          <div className="result-circle" style={{ '--score-pct': result.percentage }}>
            <span className="score-text">{result.percentage}%</span>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <span className={`badge ${passed ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '1rem', padding: '8px 24px' }}>
              {passed ? '🎉 PASSED' : '❌ FAILED'}
            </span>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            Score: <strong style={{ color: 'var(--text-primary)' }}>{result.score}</strong> / {result.total_marks}
          </p>
        </div>

        {/* Breakdown */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <span className="stat-label">Correct</span>
            <span className="stat-value" style={{ color: 'var(--accent-green)', background: 'none', WebkitTextFillColor: 'var(--accent-green)' }}>
              {result.total_correct}
            </span>
          </div>
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <span className="stat-label">Wrong</span>
            <span className="stat-value" style={{ color: 'var(--accent-red)', background: 'none', WebkitTextFillColor: 'var(--accent-red)' }}>
              {result.total_wrong}
            </span>
          </div>
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <span className="stat-label">Unanswered</span>
            <span className="stat-value" style={{ color: 'var(--text-muted)', background: 'none', WebkitTextFillColor: 'var(--text-muted)' }}>
              {result.total_unanswered}
            </span>
          </div>
        </div>

        {/* Time info */}
        {result.started_at && result.submitted_at && (
          <div className="card-static" style={{ marginTop: 'var(--space-lg)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Started: {new Date(result.started_at).toLocaleString()}
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Submitted: {new Date(result.submitted_at).toLocaleString()}
            </p>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 'var(--space-xl)' }}>
          <Link to="/student" className="btn btn-primary btn-lg" id="back-to-dashboard-btn">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
