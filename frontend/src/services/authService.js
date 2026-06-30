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

export async function fetchSsoConfig() {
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
