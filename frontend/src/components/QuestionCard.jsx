import React from 'react';

/**
 * Individual MCQ question card with selectable options.
 */
export default function QuestionCard({ question, index, selectedOption, onSelect }) {
  const options = [
    { key: 'A', text: question.option_a },
    { key: 'B', text: question.option_b },
    { key: 'C', text: question.option_c },
    { key: 'D', text: question.option_d },
  ];

  return (
    <div className="question-card slide-up" id={`question-${question.id}`}>
      <div className="question-number">Question {index + 1}</div>
      <div className="question-marks">{question.marks} mark{question.marks !== 1 ? 's' : ''}</div>
      <div className="question-text">{question.question_text}</div>

      <div className="options-list">
        {options.map(opt => (
          <button
            key={opt.key}
            className={`option-btn${selectedOption === opt.key ? ' selected' : ''}`}
            onClick={() => onSelect(question.id, opt.key)}
            id={`option-${question.id}-${opt.key}`}
          >
            <span className="option-label">{opt.key}</span>
            <span>{opt.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
