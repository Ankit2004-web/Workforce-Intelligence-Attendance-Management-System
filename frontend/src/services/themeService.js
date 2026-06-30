import { getProfileOverrides } from './userProfileStore';

export const THEME_CHANGED_EVENT = 'wfm:theme-changed';

let systemListenerAttached = false;

function resolveTheme(theme) {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme === 'dark' ? 'dark' : 'light';
}

function attachSystemListener() {
  if (systemListenerAttached) return;
  systemListenerAttached = true;

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const preference = getProfileOverrides().theme || 'light';
    if (preference === 'system') {
      applyTheme('system');
    }
  });
}

export function getThemePreference() {
  return getProfileOverrides().theme || 'light';
}

export function getResolvedTheme() {
  return resolveTheme(getThemePreference());
}

export function applyTheme(theme = 'light') {
  const preference = theme || 'light';
  const resolved = resolveTheme(preference);

  document.documentElement.setAttribute('data-theme-preference', preference);
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.style.colorScheme = resolved;

  if (preference === 'system') {
    attachSystemListener();
  }

  window.dispatchEvent(
    new CustomEvent(THEME_CHANGED_EVENT, { detail: { preference, resolved } }),
  );
}

export function initTheme() {
  applyTheme(getThemePreference());
}
