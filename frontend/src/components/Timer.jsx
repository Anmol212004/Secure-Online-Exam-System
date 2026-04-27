import React from 'react';
import useTimer from '../hooks/useTimer';

/**
 * Timer display component with visual warning states.
 */
export default function Timer({ seconds, onExpire }) {
  const { formatted, isWarning, isDanger } = useTimer(seconds, onExpire);

  const className = `timer${isDanger ? ' danger' : isWarning ? ' warning' : ''}`;

  return (
    <div className={className} id="exam-timer">
      <span>⏱</span>
      <span>{formatted}</span>
    </div>
  );
}
