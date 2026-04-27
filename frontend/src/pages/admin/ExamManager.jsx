import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const defaultExam = {
  title: '', description: '', duration_minutes: 60,
  negative_marking_ratio: 0.25, pass_percentage: 40, is_active: false,
};

export default function ExamManager() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...defaultExam });
  const [error, setError] = useState('');

  useEffect(() => { loadExams(); }, []);

  async function loadExams() {
    try {
      const res = await api.get('/exams');
      setExams(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...defaultExam });
    setError('');
    setShowModal(true);
  }

  function openEdit(exam) {
    setEditing(exam);
    setForm({
      title: exam.title,
      description: exam.description || '',
      duration_minutes: exam.duration_minutes,
      negative_marking_ratio: exam.negative_marking_ratio,
      pass_percentage: exam.pass_percentage,
      is_active: Boolean(exam.is_active),
    });
    setError('');
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/exams/${editing.id}`, form);
      } else {
        await api.post('/exams', form);
      }
      setShowModal(false);
      loadExams();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save exam');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this exam? All questions and attempts will be removed.')) return;
    try {
      await api.delete(`/exams/${id}`);
      loadExams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete exam');
    }
  }

  async function toggleActive(exam) {
    try {
      await api.put(`/exams/${exam.id}`, { is_active: !exam.is_active });
      loadExams();
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><span>Loading exams...</span></div>;
  }

  return (
    <div className="page-container fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Exam Manager</h1>
          <p>Create and manage your examinations</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="create-exam-btn">+ Create Exam</button>
      </div>

      {exams.length === 0 ? (
        <div className="card-static">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No exams yet. Click "Create Exam" to get started.</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Duration</th>
                <th>Total Marks</th>
                <th>Pass %</th>
                <th>Neg. Marking</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map(exam => (
                <tr key={exam.id}>
                  <td style={{ fontWeight: 600 }}>{exam.title}</td>
                  <td>{exam.duration_minutes} min</td>
                  <td>{exam.total_marks}</td>
                  <td>{exam.pass_percentage}%</td>
                  <td>{(exam.negative_marking_ratio * 100).toFixed(0)}%</td>
                  <td>
                    <button
                      className={`badge ${exam.is_active ? 'badge-success' : 'badge-warning'}`}
                      onClick={() => toggleActive(exam)}
                      style={{ cursor: 'pointer', border: 'none' }}
                    >
                      {exam.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <Link to={`/admin/exams/${exam.id}/questions`} className="btn btn-ghost btn-sm">Questions</Link>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(exam)}>Edit</button>
                      <Link to={`/admin/analytics/${exam.id}`} className="btn btn-ghost btn-sm">Analytics</Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(exam.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Exam' : 'Create Exam'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required id="exam-title-input" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <input className="form-control" type="number" min={1} value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: parseInt(e.target.value) || 0 })} required />
                </div>
                <div className="form-group">
                  <label>Pass Percentage</label>
                  <input className="form-control" type="number" min={0} max={100} value={form.pass_percentage} onChange={e => setForm({ ...form, pass_percentage: parseFloat(e.target.value) || 0 })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Negative Marking Ratio</label>
                  <input className="form-control" type="number" min={0} max={1} step={0.05} value={form.negative_marking_ratio} onChange={e => setForm({ ...form, negative_marking_ratio: parseFloat(e.target.value) || 0 })} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={form.is_active ? 'true' : 'false'} onChange={e => setForm({ ...form, is_active: e.target.value === 'true' })}>
                    <option value="false">Inactive</option>
                    <option value="true">Active</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" id="save-exam-btn">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
