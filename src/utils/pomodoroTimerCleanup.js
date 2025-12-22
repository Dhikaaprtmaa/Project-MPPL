// src/utils/pomodoroTimerCleanup.js
// Stop any running Pomodoro timer(s) persisted in localStorage.
//
// This app persists timer state per session in keys:
//   pomodoroTimer:<sessionId>
// and also uses cross-page notice keys:
//   pomodoroNoticePending, pomodoroNoticeSessionId
// plus realtime spent keys:
//   pomodoroSpentRT:<sessionId>
//
// We intentionally keep this helper frontend-only. It prevents the UI from
// thinking a timer is still running after logout/redirect/tab close.

export function stopAllPomodoroTimersInStorage() {
  try {
    const now = Date.now();
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k) keys.push(k);
    }

    for (const key of keys) {
      if (!key.startsWith('pomodoroTimer:')) continue;

      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const saved = JSON.parse(raw);

        // Only touch records that look like our payload.
        if (!saved || typeof saved !== 'object') continue;

        const next = {
          ...saved,
          isRunning: false,
          endAt: null,
          // Preserve remainingSeconds if it exists so user can resume later,
          // but make sure the app does not treat it as running.
          updatedAt: now,
        };

        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // ignore per-key parsing errors
      }
    }

    // Clear one-time notice flags so no stale "timer running" banner appears.
    localStorage.removeItem('pomodoroNoticePending');
    localStorage.removeItem('pomodoroNoticeSessionId');

    // Optional: clear realtime spent buffers (safe to keep, but stopping is cleaner)
    // We clear them because after logout the userId context changes.
    for (const key of keys) {
      if (key.startsWith('pomodoroSpentRT:')) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // ignore
  }
}
