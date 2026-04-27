import { useEffect, useRef } from 'react';
import api from '../api/axios';

/**
 * Anti-cheat hook — detects tab switching, copy/paste, right-click.
 * Logs events to the backend.
 *
 * @param {number|null} attemptId — current attempt ID
 * @param {boolean} active — whether anti-cheat is active
 */
export default function useAntiCheat(attemptId, active = true) {
  const tabSwitchCount = useRef(0);

  useEffect(() => {
    if (!active || !attemptId) return;

    function logEvent(eventType, details) {
      tabSwitchCount.current++;
      api.post(`/attempts/${attemptId}/cheat-log`, { eventType, details })
        .catch(() => {}); // fire-and-forget
    }

    // Tab visibility change
    function handleVisibility() {
      if (document.hidden) {
        logEvent('TAB_SWITCH', `Tab hidden — count: ${tabSwitchCount.current}`);
      }
    }

    // Prevent copy/paste
    function handleCopy(e) {
      e.preventDefault();
      logEvent('COPY_ATTEMPT', 'User attempted to copy');
    }

    function handlePaste(e) {
      e.preventDefault();
      logEvent('PASTE_ATTEMPT', 'User attempted to paste');
    }

    // Prevent right-click
    function handleContextMenu(e) {
      e.preventDefault();
      logEvent('RIGHT_CLICK', 'User right-clicked');
    }

    // Prevent keyboard shortcuts (Ctrl+C, Ctrl+V, Ctrl+A, F12)
    function handleKeydown(e) {
      if (e.ctrlKey && ['c', 'v', 'a', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        logEvent('KEYBOARD_SHORTCUT', `Ctrl+${e.key.toUpperCase()}`);
      }
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
        logEvent('DEV_TOOLS', 'Attempted to open developer tools');
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeydown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [attemptId, active]);
}
