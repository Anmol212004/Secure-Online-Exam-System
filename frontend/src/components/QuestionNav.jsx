import React from 'react';

/**
 * Question navigation grid — shows answered/current status.
 */
export default function QuestionNav({ questions, currentIndex, answers, onNavigate }) {
  return (
    <div className="question-nav">
      {questions.map((q, idx) => {
        let cls = 'question-nav-btn';
        if (idx === currentIndex) cls += ' current';
        if (answers[q.id]) cls += ' answered';

        return (
          <button
            key={q.id}
            className={cls}
            onClick={() => onNavigate(idx)}
            title={`Question ${idx + 1}${answers[q.id] ? ' (answered)' : ''}`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );
}
