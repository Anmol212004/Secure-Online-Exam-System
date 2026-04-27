import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import BarChart from '../../components/Charts';

export default function Analytics() {
  const { examId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cheatTab, setCheatTab] = useState('summary'); // 'summary' | 'timeline'

  useEffect(() => {
    loadAnalytics();
  }, [examId]);

  async function loadAnalytics() {
    try {
      const res = await api.get(`/results/analytics/${examId}`);
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><span>Loading analytics...</span></div>;
  }

  if (!data) {
    return (
      <div className="page-container">
        <div className="card-static"><div className="empty-state"><p>No analytics data available</p></div></div>
      </div>
    );
  }

  const { exam, stats, distribution, cheatStats, cheatDetails = [], cheatByStudent = [], students } = data;

  // Build distribution chart data with all buckets 0-100
  const distChart = [];
  for (let i = 0; i <= 90; i += 10) {
    const found = distribution.find(d => d.bucket_start === i);
    distChart.push({ label: `${i}-${i + 10}%`, count: found ? found.count : 0 });
  }

  const passRate = stats.totalAttempts > 0
    ? ((stats.totalPassed / stats.totalAttempts) * 100).toFixed(1)
    : 0;

  // Build per-student summary: group cheatByStudent rows by student
  const studentCheatMap = {};
  cheatByStudent.forEach(row => {
    const key = row.student_email;
    if (!studentCheatMap[key]) {
      studentCheatMap[key] = { name: row.student_name, email: row.student_email, events: {}, total: 0 };
    }
    studentCheatMap[key].events[row.event_type] = row.count;
    studentCheatMap[key].total += row.count;
  });
  const studentCheatList = Object.values(studentCheatMap).sort((a, b) => b.total - a.total);

  // Determine risk level
  function getRiskLevel(total) {
    if (total >= 10) return { label: 'High Risk', className: 'badge-danger' };
    if (total >= 5) return { label: 'Medium Risk', className: 'badge-warning' };
    if (total >= 1) return { label: 'Low Risk', className: 'badge-info' };
    return { label: 'Clean', className: 'badge-success' };
  }

  // Format event type for display
  function formatEventType(type) {
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  // Event type icon
  function getEventIcon(type) {
    switch (type) {
      case 'TAB_SWITCH': return '🔀';
      case 'KEYBOARD_SHORTCUT': return '⌨️';
      case 'COPY_ATTEMPT': return '📋';
      case 'PASTE_ATTEMPT': return '📌';
      case 'RIGHT_CLICK': return '🖱️';
      case 'DEV_TOOLS': return '🔧';
      default: return '⚠️';
    }
  }

  // Format timestamp
  function formatTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' });
  }

  const totalCheatEvents = cheatStats.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="page-container fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Analytics — {exam.title}</h1>
          <p>Performance overview and score distribution</p>
        </div>
        <Link to="/admin/exams" className="btn btn-ghost">← Back to Exams</Link>
      </div>

      {/* Stats cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Attempts</span>
          <span className="stat-value">{stats.totalAttempts}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average Score</span>
          <span className="stat-value">{stats.avgScore ?? '—'}</span>
          <span className="stat-sub">out of {exam.totalMarks}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average %</span>
          <span className="stat-value">{stats.avgPercentage ?? '—'}%</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pass Rate</span>
          <span className="stat-value">{passRate}%</span>
          <span className="stat-sub">{stats.totalPassed} passed / {stats.totalFailed} failed</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Highest Score</span>
          <span className="stat-value">{stats.maxPercentage ?? '—'}%</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Lowest Score</span>
          <span className="stat-value">{stats.minPercentage ?? '—'}%</span>
        </div>
      </div>

      {/* Score Distribution */}
      <div className="card-static" style={{ marginBottom: 'var(--space-lg)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Score Distribution</h2>
        <BarChart data={distChart} labelKey="label" valueKey="count" maxHeight={180} />
      </div>

      {/* Anti-Cheat Events — Enhanced Section */}
      {(cheatStats.length > 0 || cheatDetails.length > 0) && (
        <div className="card-static" style={{ marginBottom: 'var(--space-lg)' }}>
          {/* Section Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>🛡️ Anti-Cheat Monitor</h2>
              <span className="badge badge-danger" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>
                {totalCheatEvents} event{totalCheatEvents !== 1 ? 's' : ''} detected
              </span>
            </div>

            {/* Tab Switcher */}
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', padding: '3px' }}>
              <button
                onClick={() => setCheatTab('summary')}
                className={`btn btn-sm ${cheatTab === 'summary' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ fontSize: '0.78rem', padding: '5px 14px', border: 'none' }}
              >
                👤 Per Student
              </button>
              <button
                onClick={() => setCheatTab('timeline')}
                className={`btn btn-sm ${cheatTab === 'timeline' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ fontSize: '0.78rem', padding: '5px 14px', border: 'none' }}
              >
                📜 Event Timeline
              </button>
            </div>
          </div>

          {/* Aggregate Badges */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: 'var(--space-lg)' }}>
            {cheatStats.map((c, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '8px 16px', borderRadius: 'var(--radius-sm)',
                background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)',
                fontSize: '0.85rem', fontWeight: 600
              }}>
                <span>{getEventIcon(c.event_type)}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{formatEventType(c.event_type)}</span>
                <span style={{ color: 'var(--accent-red)', fontWeight: 800, fontSize: '1rem' }}>{c.count}</span>
              </div>
            ))}
          </div>

          {/* Per-Student Summary Tab */}
          {cheatTab === 'summary' && (
            <>
              {studentCheatList.length === 0 ? (
                <div className="empty-state"><p>No cheat events recorded</p></div>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Email</th>
                        <th style={{ textAlign: 'center' }}>Tab Switches</th>
                        <th style={{ textAlign: 'center' }}>Keyboard Shortcuts</th>
                        <th style={{ textAlign: 'center' }}>Copy Attempts</th>
                        <th style={{ textAlign: 'center' }}>Right Clicks</th>
                        <th style={{ textAlign: 'center' }}>Dev Tools</th>
                        <th style={{ textAlign: 'center' }}>Total</th>
                        <th>Risk Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentCheatList.map((s, idx) => {
                        const risk = getRiskLevel(s.total);
                        return (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>{s.name}</td>
                            <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.email}</td>
                            <td style={{ textAlign: 'center', color: (s.events.TAB_SWITCH || 0) > 0 ? 'var(--accent-red)' : 'var(--text-muted)' }}>
                              {s.events.TAB_SWITCH || 0}
                            </td>
                            <td style={{ textAlign: 'center', color: (s.events.KEYBOARD_SHORTCUT || 0) > 0 ? 'var(--accent-red)' : 'var(--text-muted)' }}>
                              {s.events.KEYBOARD_SHORTCUT || 0}
                            </td>
                            <td style={{ textAlign: 'center', color: (s.events.COPY_ATTEMPT || 0) > 0 ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                              {s.events.COPY_ATTEMPT || 0}
                            </td>
                            <td style={{ textAlign: 'center', color: (s.events.RIGHT_CLICK || 0) > 0 ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                              {s.events.RIGHT_CLICK || 0}
                            </td>
                            <td style={{ textAlign: 'center', color: (s.events.DEV_TOOLS || 0) > 0 ? 'var(--accent-red)' : 'var(--text-muted)' }}>
                              {s.events.DEV_TOOLS || 0}
                            </td>
                            <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.05rem', color: 'var(--accent-red)' }}>
                              {s.total}
                            </td>
                            <td>
                              <span className={`badge ${risk.className}`} style={{ padding: '4px 12px' }}>
                                {risk.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* Event Timeline Tab */}
          {cheatTab === 'timeline' && (
            <>
              {cheatDetails.length === 0 ? (
                <div className="empty-state"><p>No cheat events recorded</p></div>
              ) : (
                <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  <table>
                    <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                      <tr>
                        <th style={{ width: '40px' }}>#</th>
                        <th>Student</th>
                        <th>Event Type</th>
                        <th>Details</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cheatDetails.map((ev, idx) => (
                        <tr key={idx}>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{ev.student_name}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{ev.student_email}</div>
                          </td>
                          <td>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: '6px',
                              padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                              background: ev.event_type === 'TAB_SWITCH' || ev.event_type === 'DEV_TOOLS'
                                ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                              color: ev.event_type === 'TAB_SWITCH' || ev.event_type === 'DEV_TOOLS'
                                ? 'var(--accent-red)' : 'var(--accent-amber)',
                              fontSize: '0.8rem', fontWeight: 600
                            }}>
                              {getEventIcon(ev.event_type)} {formatEventType(ev.event_type)}
                            </span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {ev.details || '—'}
                          </td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            {formatTime(ev.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Student Results Table */}
      <div className="card-static">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Student Results</h2>
        {students.length === 0 ? (
          <div className="empty-state"><p>No submissions yet</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Correct</th>
                  <th>Wrong</th>
                  <th>Unanswered</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 700 }}>#{idx + 1}</td>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.email}</td>
                    <td>{s.score}</td>
                    <td>{s.percentage}%</td>
                    <td style={{ color: 'var(--accent-green)' }}>{s.total_correct}</td>
                    <td style={{ color: 'var(--accent-red)' }}>{s.total_wrong}</td>
                    <td>{s.total_unanswered}</td>
                    <td>
                      <span className={`badge ${s.percentage >= exam.passPercentage ? 'badge-success' : 'badge-danger'}`}>
                        {s.percentage >= exam.passPercentage ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
