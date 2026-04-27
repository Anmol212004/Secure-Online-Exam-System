import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ exams: 0, activeExams: 0, totalStudents: 0 });
  const [recentExams, setRecentExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const res = await api.get('/exams');
      const exams = res.data.data;
      setRecentExams(exams.slice(0, 5));
      setStats({
        exams: exams.length,
        activeExams: exams.filter(e => e.is_active).length,
        totalStudents: '—',
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-container"><div className="spinner" /><span>Loading dashboard...</span></div>
    );
  }

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Manage exams, questions, and view student analytics</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Exams</span>
          <span className="stat-value">{stats.exams}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Exams</span>
          <span className="stat-value">{stats.activeExams}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Quick Action</span>
          <Link to="/admin/exams" className="btn btn-primary" id="manage-exams-btn">Manage Exams</Link>
        </div>
      </div>

      {/* Recent Exams */}
      <div className="card-static">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Recent Exams</h2>
          <Link to="/admin/exams" className="btn btn-ghost btn-sm">View All</Link>
        </div>

        {recentExams.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No exams created yet. Create your first exam!</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Duration</th>
                  <th>Marks</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentExams.map(exam => (
                  <tr key={exam.id}>
                    <td style={{ fontWeight: 600 }}>{exam.title}</td>
                    <td>{exam.duration_minutes} min</td>
                    <td>{exam.total_marks}</td>
                    <td>
                      <span className={`badge ${exam.is_active ? 'badge-success' : 'badge-warning'}`}>
                        {exam.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '8px' }}>
                      <Link to={`/admin/exams/${exam.id}/questions`} className="btn btn-ghost btn-sm">Questions</Link>
                      <Link to={`/admin/analytics/${exam.id}`} className="btn btn-ghost btn-sm">Analytics</Link>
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
