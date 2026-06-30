import { get } from './apiClient';
import { unwrapResponse } from './apiUtils';
import { getAuthSession } from './authSession';

export function normalizeCurrentUser(raw) {
  if (!raw || typeof raw !== 'object') {
    return {};
  }

  return {
    userPublicId: raw.userPublicId ?? raw.UserPublicId ?? null,
    firstName: raw.firstName ?? raw.FirstName ?? '',
    lastName: raw.lastName ?? raw.LastName ?? '',
    email: raw.email ?? raw.Email ?? '',
    phone: raw.phone ?? raw.Phone ?? '',
    employeeCode: raw.employeeCode ?? raw.EmployeeCode ?? '',
    employeePublicId: raw.employeePublicId ?? raw.EmployeePublicId ?? null,
    departmentName: raw.departmentName ?? raw.DepartmentName ?? '',
    locationName: raw.locationName ?? raw.LocationName ?? '',
    profilePictureUrl: raw.profilePictureUrl ?? raw.ProfilePictureUrl ?? null,
    timeZone: raw.timeZone ?? raw.TimeZone ?? 'Asia/Kolkata',
    roles: raw.roles ?? raw.Roles ?? [],
  };
}

export function buildCurrentUserFromSession() {
  const session = getAuthSession();
  const user = session?.user;
  if (!user) {
    return {};
  }

  const nameParts = (user.name ?? '').trim().split(/\s+/).filter(Boolean);

  return normalizeCurrentUser({
    userPublicId: user.userPublicId,
    firstName: user.firstName ?? nameParts[0] ?? '',
    lastName: user.lastName ?? nameParts.slice(1).join(' ') ?? '',
    email: user.email ?? user.username ?? '',
    employeeCode: user.employeeCode ?? '',
    employeePublicId: user.employeePublicId ?? null,
    profilePictureUrl: user.profilePictureUrl ?? null,
  });
}

export async function fetchCurrentUser() {
  const response = await get('/api/auth/me');
  return normalizeCurrentUser(unwrapResponse(response));
}
