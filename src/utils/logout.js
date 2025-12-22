import { supabase } from '../config/supabaseClient';
import { stopAllPomodoroTimersInStorage } from './pomodoroTimerCleanup';

/**
 * Unified logout handler for this app.
 *
 * Order matters:
 * 1) Sign out from Supabase to clear the persisted Supabase session.
 * 2) Clear backend JWT + cached user info from localStorage.
 * 3) Redirect to /login.
 *
 * @param {object} [opts]
 * @param {(path: string, navOptions?: any) => void} [opts.navigate] react-router navigate()
 * @param {(path: string) => void} [opts.redirect] fallback redirect function (e.g. window.location.assign)
 */
export async function handleLogout(opts = {}) {
  const { navigate, redirect } = opts;

  // Stop running Pomodoro timers immediately (UI + persisted state)
  stopAllPomodoroTimersInStorage();

  // 1) CRITICAL: clears Supabase persisted session
  try {
    await supabase.auth.signOut();
  } catch {
    // Even if Supabase signOut fails (offline, etc), still clear local app tokens.
  }

  // 2) Clear local app auth + user caches
  try {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userInfo');

    // Also clear NavbarAvatar cache so initials refresh immediately
    localStorage.removeItem('meCache:v1');
  } catch {
    // ignore
  }

  // 3) Redirect
  if (typeof navigate === 'function') {
    navigate('/login', { replace: true });
    return;
  }

  if (typeof redirect === 'function') {
    redirect('/login');
    return;
  }

  window.location.href = '/login';
}
