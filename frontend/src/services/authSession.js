export const AUTH_SESSION_KEY = 'wfm_auth_session';

const REMEMBER_KEY = 'wfm_remember_username';
const PROFILE_UPDATED_EVENT = 'wfm:profile-updated';

export function getAuthSession() {
  try {
    const stored = localStorage.getItem(AUTH_SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session) {
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent('wfm:auth-updated'));
  return session;
}

export function updateAuthSessionUser(updates) {
  const session = getAuthSession();
  if (!session?.user) return null;
  return saveAuthSession({
    ...session,
    user: { ...session.user, ...updates },
  });
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_SESSION_KEY);
  window.dispatchEvent(new CustomEvent('wfm:auth-updated'));
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
}

export function saveRememberedUsername(username) {
  localStorage.setItem(REMEMBER_KEY, username);
}

export function getRememberedUsername() {
  return localStorage.getItem(REMEMBER_KEY) || '';
}

export function clearRememberedUsername() {
  localStorage.removeItem(REMEMBER_KEY);
}

export function isAuthenticated() {
  return Boolean(getAuthSession()?.token);
}
