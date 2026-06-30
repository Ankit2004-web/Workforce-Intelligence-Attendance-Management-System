import { getAuthSession } from './authSession';
import { MOCK_PROFILE } from './mockSettingsData';

const STORAGE_KEY = 'wfm_profile_overrides';
export const PROFILE_UPDATED_EVENT = 'wfm:profile-updated';

function resolveCurrentUser() {
  const session = getAuthSession();
  if (session?.user) {
    const name = session.user.name ?? '';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return {
      name,
      firstName: session.user.firstName ?? parts[0] ?? '',
      lastName: session.user.lastName ?? parts.slice(1).join(' ') ?? '',
      role: session.user.role,
    };
  }

  return {
    name: `${MOCK_PROFILE.firstName} ${MOCK_PROFILE.lastName}`.trim(),
    firstName: MOCK_PROFILE.firstName,
    lastName: MOCK_PROFILE.lastName,
    role: 'Administrator',
  };
}

export const CURRENT_USER = resolveCurrentUser();

export function getUserInitials(name, firstName, lastName) {
  const first = (firstName ?? '').trim();
  const last = (lastName ?? '').trim();

  if (first || last) {
    const initials = `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();
    if (initials) return initials;
  }

  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getCurrentUserStorageKey() {
  const user = getAuthSession()?.user;
  if (!user) return null;
  return user.userPublicId || user.email || user.username || null;
}

function readStore() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { global: {}, users: {} };
    }

    const parsed = JSON.parse(stored);
    if (parsed?.users && typeof parsed.users === 'object') {
      return {
        global: parsed.global ?? {},
        users: parsed.users,
      };
    }

    // Legacy flat shape — keep language/theme globally, discard shared profile photo.
    const migrated = {
      global: {
        ...(parsed.language !== undefined ? { language: parsed.language } : {}),
        ...(parsed.theme !== undefined ? { theme: parsed.theme } : {}),
      },
      users: {},
    };
    writeStore(migrated);
    return migrated;
  } catch {
    return { global: {}, users: {} };
  }
}

function writeStore(store) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      global: store.global ?? {},
      users: store.users ?? {},
    }),
  );
}

export function getProfileOverrides() {
  const userKey = getCurrentUserStorageKey();
  const store = readStore();

  if (!userKey) {
    return { ...store.global };
  }

  return {
    ...store.global,
    ...(store.users[userKey] ?? {}),
  };
}

export function getProfilePictureUrl() {
  const session = getAuthSession();
  if (!session?.user) {
    return null;
  }

  const sessionPicture = session.user.profilePictureUrl;
  if (sessionPicture) {
    return sessionPicture;
  }

  return getProfileOverrides().profilePictureUrl || null;
}

export function saveProfileOverrides(overrides) {
  const userKey = getCurrentUserStorageKey();
  const store = readStore();
  const { language, theme, ...userScoped } = overrides;

  if (language !== undefined || theme !== undefined) {
    store.global = {
      ...store.global,
      ...(language !== undefined ? { language } : {}),
      ...(theme !== undefined ? { theme } : {}),
    };
  }

  if (userKey && Object.keys(userScoped).length > 0) {
    const nextUserEntry = {
      ...(store.users[userKey] ?? {}),
      ...userScoped,
    };

    if (userScoped.profilePictureUrl === null) {
      delete nextUserEntry.profilePictureUrl;
    }

    if (Object.keys(nextUserEntry).length > 0) {
      store.users[userKey] = nextUserEntry;
    } else {
      delete store.users[userKey];
    }
  }

  writeStore(store);
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
}

export function syncProfilePictureForCurrentUser(profilePictureUrl) {
  saveProfileOverrides({ profilePictureUrl: profilePictureUrl ?? null });
}

export function getInitialProfile() {
  return {
    ...MOCK_PROFILE,
    profilePictureUrl: null,
    ...getProfileOverrides(),
  };
}

export function getCurrentUserProfile() {
  return resolveCurrentUser();
}
