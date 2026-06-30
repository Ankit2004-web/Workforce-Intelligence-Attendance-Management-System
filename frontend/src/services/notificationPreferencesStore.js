import { DEFAULT_PREFERENCES, clonePreferences } from './mockNotificationData';

const PREFS_STORAGE_KEY = 'wfm_notification_preferences';
const DELIVERY_LOG_KEY = 'wfm_notification_delivery_log';
const TEAMS_WEBHOOK_KEY = 'wfm_teams_webhook_url';

export const MANAGER_DIRECTORY = {
  manager: {
    roleCode: 'manager',
    name: 'Manager User',
    email: 'manager@nmrk.com',
    outlookEmail: 'manager@nmrk.com',
    teamsHandle: '@Manager User',
  },
  hr: {
    roleCode: 'hr',
    name: 'HR User',
    email: 'hr@nmrk.com',
    outlookEmail: 'hr@nmrk.com',
    teamsHandle: '@HR User',
  },
};

/** Demo: employee leave requests notify the reporting manager account. */
export function resolveManagerForLeaveAlert() {
  return MANAGER_DIRECTORY.manager;
}

export function loadNotificationPreferences(roleCode = 'manager') {
  try {
    const stored = localStorage.getItem(`${PREFS_STORAGE_KEY}:${roleCode}`);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    /* use defaults */
  }
  return clonePreferences(DEFAULT_PREFERENCES);
}

export function saveNotificationPreferences(roleCode, preferences) {
  localStorage.setItem(`${PREFS_STORAGE_KEY}:${roleCode}`, JSON.stringify(preferences));
  window.dispatchEvent(new CustomEvent('wfm:notification-prefs-updated'));
}

export function getTeamsWebhookUrl() {
  return localStorage.getItem(TEAMS_WEBHOOK_KEY) || '';
}

export function setTeamsWebhookUrl(url) {
  if (url) {
    localStorage.setItem(TEAMS_WEBHOOK_KEY, url);
  } else {
    localStorage.removeItem(TEAMS_WEBHOOK_KEY);
  }
}

export function getEnabledChannels(preferences, section, itemId) {
  const item = preferences?.[section]?.items?.find((entry) => entry.id === itemId);
  if (!item) {
    return { inApp: true, email: true, teams: true };
  }
  return {
    inApp: Boolean(item.inApp),
    email: Boolean(item.email),
    teams: Boolean(item.teams),
  };
}

export function appendDeliveryLog(entry) {
  const existing = loadDeliveryLog();
  const next = [{ ...entry, id: `delivery-${Date.now()}`, timestamp: new Date().toISOString() }, ...existing].slice(0, 50);
  localStorage.setItem(DELIVERY_LOG_KEY, JSON.stringify(next));
  return next;
}

export function loadDeliveryLog() {
  try {
    const stored = localStorage.getItem(DELIVERY_LOG_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}
