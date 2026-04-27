import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

const defaultQ = {
  question_text: '', option_a: '', option_b: '', option_c: '', option_d: '',
  correct_option: 'A', marks: 1,
};

export default function QuestionManager() {
  const { examId } = useParams();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...defaultQ });
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, [examId]);

  async function loadData() {
    try {
      const [examRes, qRes] = await Promise.all([
        api.get(`/exams/${examId}`),
        api.get(`/questions/exam/${examId}`),
      ]);
      setExam(examRes.data.data);
      setQuestions(qRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...defaultQ });
    setError('');
    setShowModal(true);
  }

  function openEdit(q) {
    setEditing(q);
    setForm({
      question_text: q.question_text,
      option_a: q.option_a, option_b: q.option_b,
      option_c: q.option_c, option_d: q.option_d,
      correct_option: q.correct_option, marks: q.marks,
    });
    setError('');
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/questions/${editing.id}`, form);
      } else {
        await api.post(`/questions/exam/${examId}`, form);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save question');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`);
      loadData();
    } catch (err) {
      alert('Failed to delete question');
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><span>Loading questions...</span></div>;
  }

  return (
    <div className="page-container fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Questions — {exam?.title}</h1>
          <p>Total: {questions.length} questions · {exam?.total_marks} marks</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/admin/exams" className="btn btn-ghost">← Back</Link>
          <button className="btn btn-primary" onClick={openCreate} id="add-question-btn">+ Add Question</button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="card-static">
          <div className="empty-state">
            <div className="empty-icon">❓</div>
            <p>No questions added yet. Add your first question!</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {questions.map((q, idx) => (
            <div key={q.id} className="card" style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                  Q{idx + 1} · {q.marks} marks
                </span>
                <span className="badge badge-success">Answer: {q.correct_option}</span>
              </div>
              <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '12px' }}>{q.question_text}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                {['A', 'B', 'C', 'D'].map(opt => (
                  <div key={opt} style={{
                    padding: '8px 12px', borderRadius: '8px', fontSize: '0.9rem',
                    background: q.correct_option === opt ? 'rgba(16,185,129,0.15)' : 'var(--bg-glass)',
                    border: `1px solid ${q.correct_option === opt ? 'rgba(16,185,129,0.3)' : 'var(--border-color)'}`,
                    color: q.correct_option === opt ? 'var(--accent-green)' : 'var(--text-secondary)',
                  }}>
                    <strong>{opt}.</strong> {q[`option_${opt.toLowerCase()}`]}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Question Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Question' : 'Add Question'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Question Text</label>
                <textarea className="form-control" rows={3} value={form.question_text} onChange={e => setForm({ ...form, question_text: e.target.value })} required id="question-text-input" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {['A', 'B', 'C', 'D'].map(opt => (
                  <div className="form-group" key={opt}>
                    <label>Option {opt}</label>
                    <input className="form-control" value={form[`option_${opt.toLowerCase()}`]} onChange={e => setForm({ ...form, [`option_${opt.toLowerCase()}`]: e.target.value })} required />
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Correct Option</label>
                  <select className="form-control" value={form.correct_option} onChange={e => setForm({ ...form, correct_option: e.target.value })}>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Marks</label>
                  <input className="form-control" type="number" min={0.5} step={0.5} value={form.marks} onChange={e => setForm({ ...form, marks: parseFloat(e.target.value) || 1 })} required />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" id="save-question-btn">{editing ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
