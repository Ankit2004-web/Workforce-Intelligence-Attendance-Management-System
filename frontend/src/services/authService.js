import { post, get, put } from './apiClient';
import { saveAuthSession, getAuthSession } from './authSession';
import { getDashboardRouteForRole } from '../config/roleAccess';
import { unwrapResponse } from './apiUtils';
import { syncProfilePictureForCurrentUser } from './userProfileStore';
import { invalidateEmployeeListCache } from './employeeService';

let ssoConfigCache = null;
let ssoConfigPromise = null;

const ROLE_NAME_TO_CODE = {
  admin: 'admin',
  employee: 'employee',
  manager: 'manager',
  hr: 'hr',
  Admin: 'admin',
  Employee: 'employee',
  Manager: 'manager',
  HR: 'hr',
};

const ROLE_PRIORITY = ['admin', 'hr', 'manager', 'employee'];

function mapRoleNameToCode(roleName) {
  return ROLE_NAME_TO_CODE[roleName] ?? roleName?.toLowerCase?.() ?? null;
}

export function resolvePrimaryRoleCode(rolesOrCodes = [], requiredRoleCode = null) {
  if (requiredRoleCode) {
    return requiredRoleCode.trim().toLowerCase();
  }

  const codes = rolesOrCodes
    .map((role) => mapRoleNameToCode(role) ?? role?.toLowerCase?.())
    .filter(Boolean);

  return ROLE_PRIORITY.find((code) => codes.includes(code)) ?? codes[0] ?? 'employee';
}

function buildSessionFromLoginResponse(loginData, username, requiredRoleCode) {
  const roleCodes = loginData.roleCodes?.length
    ? loginData.roleCodes.map((code) => code.toLowerCase())
    : (loginData.roles ?? []).map((role) => mapRoleNameToCode(role)).filter(Boolean);

  const roleCode = requiredRoleCode
    ? requiredRoleCode.trim().toLowerCase()
    : (loginData.primaryRoleCode?.toLowerCase()
      ?? resolvePrimaryRoleCode(roleCodes.length ? roleCodes : loginData.roles ?? []));

  const roleName =
    loginData.roles?.find((role) => mapRoleNameToCode(role) === roleCode)
    ?? loginData.roles?.[0]
    ?? roleCode;

  return {
    user: {
      userPublicId: loginData.userPublicId,
      username: username.trim(),
      email: loginData.email,
      name: loginData.fullName,
      firstName: loginData.firstName ?? loginData.fullName?.split(/\s+/)[0] ?? '',
      lastName: loginData.lastName ?? loginData.fullName?.split(/\s+/).slice(1).join(' ') ?? '',
      role: roleName,
      roleCode,
      roleCodes,
      employeeCode: loginData.employeeCode ?? null,
      employeePublicId: loginData.employeePublicId ?? null,
      roles: loginData.roles ?? [],
      permissions: loginData.permissions ?? [],
      profilePictureUrl: loginData.profilePictureUrl ?? null,
    },
    token: loginData.accessToken,
    refreshToken: loginData.refreshToken,
    expiresAt: loginData.expiresAt,
  };
}

function extractErrorMessage(error) {
  const data = error.response?.data;
  if (data?.message) {
    return data.message;
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors[0];
  }
  if (error.message === 'Network Error') {
    return 'Unable to reach the server. Check that the API is running and VITE_API_BASE_URL is correct.';
  }
  return error.message || 'Unable to sign in. Please try again.';
}

export async function login(username, password, requiredRoleCode = null) {
  try {
    const response = await post('/api/auth/login', {
      username: username.trim(),
      password,
      requiredRoleCode: requiredRoleCode ?? undefined,
    });

    const envelope = response.data;

    if (!envelope?.success || !envelope?.data?.accessToken) {
      throw new Error(envelope?.message || 'Invalid username or password.');
    }

    const session = buildSessionFromLoginResponse(
      envelope.data,
      username,
      requiredRoleCode,
    );

    saveAuthSession(session);
    syncProfilePictureFromLogin(envelope.data);
    invalidateEmployeeListCache();

    return {
      session,
      dashboard: getDashboardRouteForRole(session.user.roleCode),
    };
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function refreshSession(refreshToken) {
  const response = await post('/api/auth/refresh', { refreshToken });
  const envelope = response.data;

  if (!envelope?.success || !envelope?.data?.accessToken) {
    throw new Error(envelope?.message || 'Session expired. Please sign in again.');
  }

  const existing = getAuthSession();
  const session = buildSessionFromLoginResponse(
    envelope.data,
    existing?.user?.username ?? envelope.data.email,
    existing?.user?.roleCode,
  );

  saveAuthSession(session);
  syncProfilePictureFromLogin(envelope.data);
  invalidateEmployeeListCache();
  return session;
}

function syncProfilePictureFromLogin(loginData) {
  syncProfilePictureForCurrentUser(loginData?.profilePictureUrl ?? null);
}

export async function updateProfilePicture(profilePictureUrl) {
  try {
    const response = await put('/api/auth/profile-picture', { profilePictureUrl });
    return unwrapResponse(response);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error(
        'Profile photo service is unavailable. Restart the WFIMS backend API and try again.',
      );
    }
    throw error;
  }
}

export async function forgotPassword(email) {
  const response = await post('/api/auth/forgot-password', { email });
  return unwrapResponse(response);
}

export async function resetPassword(token, newPassword) {
  const response = await post('/api/auth/reset-password', { token, newPassword });
  return unwrapResponse(response);
}

export async function changePassword(currentPassword, newPassword) {
  const response = await post('/api/auth/change-password', { currentPassword, newPassword });
  return unwrapResponse(response);
}

export function clearSsoConfigCache() {
  ssoConfigCache = null;
  ssoConfigPromise = null;
}

export async function fetchSsoConfig(refresh = false) {
  if (refresh) clearSsoConfigCache();
  if (ssoConfigCache) return ssoConfigCache;
  if (!ssoConfigPromise) {
    ssoConfigPromise = get('/api/auth/sso-config')
      .then((response) => unwrapResponse(response))
      .then((data) => {
        ssoConfigCache = data;
        return data;
      })
      .catch((error) => {
        ssoConfigPromise = null;
        throw error;
      });
  }
  return ssoConfigPromise;
}

const GOOGLE_STATE_KEY = 'google_oauth_state';
const GOOGLE_VERIFIER_KEY = 'google_pkce_verifier';

function toBase64Url(bytes) {
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function randomBase64Url(byteLength) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
}

async function sha256Base64Url(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return toBase64Url(new Uint8Array(digest));
}

export async function startGoogleSignIn(config) {
  const verifier = randomBase64Url(32);
  const state = randomBase64Url(16);
  sessionStorage.setItem(GOOGLE_VERIFIER_KEY, verifier);
  sessionStorage.setItem(GOOGLE_STATE_KEY, state);
  const challenge = await sha256Base64Url(verifier);
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', config.googleClientId);
  url.searchParams.set('redirect_uri', config.googleRedirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('prompt', 'select_account');
  window.location.assign(url.toString());
}

let googleSignInTask = null;

export function completeGoogleSignIn() {
  if (!googleSignInTask) {
    googleSignInTask = (async () => {
      const callback = readGoogleCallback();
      if (callback.error === 'access_denied') {
        throw new Error('GOOGLE_CANCELLED');
      }
      if (!callback.stateMatches || !callback.code || !callback.verifier) {
        throw new Error('GOOGLE_INCOMPLETE');
      }
      const config = await fetchSsoConfig(true);
      if (!config?.googleRedirectUri) {
        throw new Error('GOOGLE_NOT_CONFIGURED');
      }
      return loginWithGoogle(callback.code, callback.verifier, config.googleRedirectUri);
    })().finally(() => {
      googleSignInTask = null;
    });
  }
  return googleSignInTask;
}

export function readGoogleCallback() {
  const params = new URLSearchParams(window.location.search);
  const state = params.get('state');
  const storedState = sessionStorage.getItem(GOOGLE_STATE_KEY);
  const verifier = sessionStorage.getItem(GOOGLE_VERIFIER_KEY);
  sessionStorage.removeItem(GOOGLE_STATE_KEY);
  sessionStorage.removeItem(GOOGLE_VERIFIER_KEY);
  return {
    error: params.get('error'),
    code: params.get('code'),
    verifier,
    stateMatches: Boolean(state) && state === storedState,
  };
}

const MICROSOFT_STATE_KEY = 'microsoft_oauth_state';
const MICROSOFT_VERIFIER_KEY = 'microsoft_pkce_verifier';

export async function startMicrosoftSignIn(config) {
  const verifier = randomBase64Url(32);
  const state = randomBase64Url(16);
  sessionStorage.setItem(MICROSOFT_VERIFIER_KEY, verifier);
  sessionStorage.setItem(MICROSOFT_STATE_KEY, state);
  const challenge = await sha256Base64Url(verifier);
  const tenant = config.microsoftTenantId && !/^[0-9a-f-]{36}$/i.test(config.microsoftTenantId)
    ? config.microsoftTenantId
    : 'common';
  const url = new URL(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize`);
  url.searchParams.set('client_id', config.microsoftClientId);
  url.searchParams.set('redirect_uri', config.microsoftRedirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('response_mode', 'query');
  url.searchParams.set('scope', 'openid profile email');
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('prompt', 'select_account');
  window.location.assign(url.toString());
}

function readMicrosoftCallback() {
  const params = new URLSearchParams(window.location.search);
  const state = params.get('state');
  const storedState = sessionStorage.getItem(MICROSOFT_STATE_KEY);
  const verifier = sessionStorage.getItem(MICROSOFT_VERIFIER_KEY);
  sessionStorage.removeItem(MICROSOFT_STATE_KEY);
  sessionStorage.removeItem(MICROSOFT_VERIFIER_KEY);
  return {
    error: params.get('error'),
    code: params.get('code'),
    verifier,
    stateMatches: Boolean(state) && state === storedState,
  };
}

let microsoftSignInTask = null;

export function completeMicrosoftSignIn() {
  if (!microsoftSignInTask) {
    microsoftSignInTask = (async () => {
      const callback = readMicrosoftCallback();
      if (callback.error === 'access_denied') {
        throw new Error('MICROSOFT_CANCELLED');
      }
      if (!callback.stateMatches || !callback.code || !callback.verifier) {
        throw new Error('MICROSOFT_INCOMPLETE');
      }
      const config = await fetchSsoConfig(true);
      if (!config?.microsoftRedirectUri) {
        throw new Error('MICROSOFT_NOT_CONFIGURED');
      }
      return loginWithMicrosoft(callback.code, callback.verifier, config.microsoftRedirectUri);
    })().finally(() => {
      microsoftSignInTask = null;
    });
  }
  return microsoftSignInTask;
}

export async function loginWithMicrosoft(code, codeVerifier, redirectUri) {
  try {
    const response = await post('/api/auth/microsoft', { code, codeVerifier, redirectUri });
    const envelope = response.data;
    if (!envelope?.success || !envelope?.data?.accessToken) {
      throw new Error(envelope?.message || 'Unable to sign in with Microsoft.');
    }
    const session = buildSessionFromLoginResponse(envelope.data, envelope.data.email);
    saveAuthSession(session);
    syncProfilePictureFromLogin(envelope.data);
    invalidateEmployeeListCache();
    return {
      session,
      dashboard: getDashboardRouteForRole(session.user.roleCode),
    };
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}

export async function loginWithGoogle(code, codeVerifier, redirectUri) {
  try {
    const response = await post('/api/auth/google', {
      code,
      codeVerifier,
      redirectUri,
    });
    const envelope = response.data;
    if (!envelope?.success || !envelope?.data?.accessToken) {
      throw new Error(envelope?.message || 'Unable to sign in with Google.');
    }
    const session = buildSessionFromLoginResponse(envelope.data, envelope.data.email);
    saveAuthSession(session);
    syncProfilePictureFromLogin(envelope.data);
    invalidateEmployeeListCache();
    return {
      session,
      dashboard: getDashboardRouteForRole(session.user.roleCode),
    };
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
}
