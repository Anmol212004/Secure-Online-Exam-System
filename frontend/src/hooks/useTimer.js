import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Timer hook that counts down from an initial value in seconds.
 * Syncs with the backend-provided time remaining.
 *
 * @param {number} initialSeconds — time remaining from server
 * @param {function} onExpire — called when timer hits 0
 * @returns {{ timeRemaining, formatted, isWarning, isDanger }}
 */
export default function useTimer(initialSeconds, onExpire) {
  const [timeRemaining, setTimeRemaining] = useState(Math.max(0, initialSeconds));
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);

  useEffect(() => { onExpireRef.current = onExpire; }, [onExpire]);

  useEffect(() => {
    setTimeRemaining(Math.max(0, initialSeconds));
    expiredRef.current = false;
  }, [initialSeconds]);

  useEffect(() => {
    if (timeRemaining <= 0 && !expiredRef.current) {
      expiredRef.current = true;
      onExpireRef.current?.();
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        const next = prev - 1;
        if (next <= 0 && !expiredRef.current) {
          expiredRef.current = true;
          setTimeout(() => onExpireRef.current?.(), 0);
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining]);

  const hours   = Math.floor(timeRemaining / 3600);
  const minutes = Math.floor((timeRemaining % 3600) / 60);
  const seconds = timeRemaining % 60;

  const formatted = hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return {
    timeRemaining,
    formatted,
    isWarning: timeRemaining <= 300 && timeRemaining > 60,
    isDanger: timeRemaining <= 60,
  };
}
