import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Timer from '../../components/Timer';
import QuestionCard from '../../components/QuestionCard';
import QuestionNav from '../../components/QuestionNav';
import useAntiCheat from '../../hooks/useAntiCheat';

export default function ExamRoom() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [examData, setExamData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const answersRef = useRef({});
  const autoSaveTimer = useRef(null);

  // Anti-cheat active during exam
  useAntiCheat(attemptId, !submitted);

  // Load attempt data
  useEffect(() => {
    loadAttempt();
    return () => {
      if (autoSaveTimer.current) clearInterval(autoSaveTimer.current);
    };
  }, [attemptId]);

  async function loadAttempt() {
    try {
      const res = await api.get(`/attempts/${attemptId}`);
      const data = res.data.data;

      if (data.isSubmitted) {
        navigate(`/student/result/${attemptId}`, { replace: true });
        return;
      }

      setExamData(data);
      setQuestions(data.questions);
      setAnswers(data.savedAnswers || {});
      answersRef.current = data.savedAnswers || {};

      // Start auto-save interval (every 10 seconds)
      autoSaveTimer.current = setInterval(() => {
        autoSaveAnswers();
      }, 10000);
    } catch (err) {
      console.error(err);
      alert('Failed to load exam. Please try again.');
      navigate('/student');
    } finally {
      setLoading(false);
    }
  }

  // Save all unsaved answers to backend
  async function autoSaveAnswers() {
    const currentAnswers = answersRef.current;
    for (const [questionId, selectedOption] of Object.entries(currentAnswers)) {
      try {
        await api.post(`/attempts/${attemptId}/answer`, {
          questionId: parseInt(questionId),
          selectedOption,
        });
      } catch (err) {
        // Silently fail — will retry on next cycle
      }
    }
  }

  // Handle option selection
  const handleSelect = useCallback(async (questionId, option) => {
    setAnswers(prev => {
      const updated = { ...prev, [questionId]: option };
      answersRef.current = updated;
      return updated;
    });

    // Immediate save to backend
    try {
      await api.post(`/attempts/${attemptId}/answer`, {
        questionId,
        selectedOption: option,
      });
    } catch (err) {
      console.error('Failed to save answer:', err);
    }
  }, [attemptId]);

  // Submit exam
  const handleSubmit = useCallback(async () => {
    if (submitting || submitted) return;

    const shouldSubmit = window.confirm('Are you sure you want to submit? You cannot change your answers after submission.');
    if (!shouldSubmit) return;

    await doSubmit();
  }, [submitting, submitted, attemptId]);

  // Auto-submit (no confirmation)
  const handleAutoSubmit = useCallback(async () => {
    if (submitting || submitted) return;
    await doSubmit();
  }, [submitting, submitted, attemptId]);

  async function doSubmit() {
    setSubmitting(true);
    try {
      // Save any pending answers first
      await autoSaveAnswers();
      await api.post(`/attempts/${attemptId}/submit`);
      setSubmitted(true);
      if (autoSaveTimer.current) clearInterval(autoSaveTimer.current);
      navigate(`/student/result/${attemptId}`, { replace: true });
    } catch (err) {
      alert('Failed to submit exam. Please try again.');
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner" /><span>Loading exam...</span></div>;
  }

  if (!examData || questions.length === 0) {
    return (
      <div className="page-container">
        <div className="card-static"><div className="empty-state"><p>No questions found for this exam.</p></div></div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="page-container fade-in" style={{ maxWidth: '100%', padding: '0 var(--space-lg)' }}>
      {/* Exam header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: 'var(--space-md) 0', borderBottom: '1px solid var(--border-color)',
        marginBottom: 'var(--space-md)',
      }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{examData.examTitle}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {answeredCount}/{questions.length} answered
          </span>
          <Timer seconds={examData.timeRemaining} onExpire={handleAutoSubmit} />
        </div>
      </div>

      <div className="exam-room">
        {/* Main question area */}
        <div className="exam-main">
          <QuestionCard
            question={currentQuestion}
            index={currentIdx}
            selectedOption={answers[currentQuestion.id] || null}
            onSelect={handleSelect}
          />

          {/* Navigation buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-md)' }}>
            <button
              className="btn btn-ghost"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(prev => prev - 1)}
              id="prev-question-btn"
            >
              ← Previous
            </button>

            {currentIdx === questions.length - 1 ? (
              <button
                className="btn btn-success btn-lg"
                onClick={handleSubmit}
                disabled={submitting}
                id="submit-exam-btn"
              >
                {submitting ? 'Submitting...' : '✓ Submit Exam'}
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => setCurrentIdx(prev => prev + 1)}
                id="next-question-btn"
              >
                Next →
              </button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="exam-sidebar">
          <div className="exam-sidebar-section">
            <h3>Navigation</h3>
            <QuestionNav
              questions={questions}
              currentIndex={currentIdx}
              answers={answers}
              onNavigate={setCurrentIdx}
            />
          </div>

          <div className="exam-sidebar-section">
            <h3>Legend</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 20, height: 20, borderRadius: 4, border: '1.5px solid var(--accent-cyan)', background: 'rgba(0,212,255,0.1)' }} />
                <span>Current</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 20, height: 20, borderRadius: 4, background: 'rgba(16,185,129,0.2)', border: '1.5px solid rgba(16,185,129,0.4)' }} />
                <span>Answered</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 20, height: 20, borderRadius: 4, background: 'var(--bg-glass)', border: '1.5px solid var(--border-color)' }} />
                <span>Not answered</span>
              </div>
            </div>
          </div>

          <div className="exam-sidebar-section" style={{ marginTop: 'auto' }}>
            <button
              className="btn btn-success"
              style={{ width: '100%' }}
              onClick={handleSubmit}
              disabled={submitting}
              id="sidebar-submit-btn"
            >
              {submitting ? 'Submitting...' : 'Submit Exam'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
