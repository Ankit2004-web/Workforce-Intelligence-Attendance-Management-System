import { get, patch, post, put } from './apiClient';
import { unwrapResponse } from './apiUtils';
import { mapUserFromApi } from '../mappers/apiMappers';
import { getCachedRequest, invalidateRequestCache } from './requestCache';
import { invalidateEmployeeListCache, notifyEmployeesUpdated } from './employeeService';

const USERS_LIST_CACHE_TTL_MS = 2 * 60_000;

function normalizeUserList(data) {
  const items = Array.isArray(data) ? data : (data?.items ?? data?.users ?? []);
  return items.map(mapUserFromApi);
}

export async function fetchUsers(params = {}) {
  const cacheKey = `users:${JSON.stringify(params)}`;
  return getCachedRequest(cacheKey, USERS_LIST_CACHE_TTL_MS, async () => {
    const response = await get('/api/users', { params });
    const data = unwrapResponse(response);
    return {
      ...((data && typeof data === 'object' && !Array.isArray(data)) ? data : {}),
      items: normalizeUserList(data),
    };
  });
}

export async function fetchUser(userPublicId) {
  const response = await get(`/api/users/${userPublicId}`);
  return mapUserFromApi(unwrapResponse(response));
}

export async function createUser(payload) {
  const response = await post('/api/users', {
    username: payload.username,
    email: payload.email,
    password: payload.password,
    firstName: payload.firstName,
    lastName: payload.lastName,
    phone: payload.phone || null,
    roleCode: payload.roleCode,
  });
  invalidateRequestCache('users:');
  invalidateEmployeeListCache();
  notifyEmployeesUpdated();
  return mapUserFromApi(unwrapResponse(response));
}

export async function updateUser(userPublicId, payload) {
  const response = await put(`/api/users/${userPublicId}`, {
    firstName: payload.firstName,
    lastName: payload.lastName,
    phone: payload.phone || null,
    roleCode: payload.roleCode || null,
  });
  invalidateRequestCache('users:');
  return mapUserFromApi(unwrapResponse(response));
}

export async function updateUserStatus(userPublicId, isActive) {
  const status = isActive ? 'Active' : 'Inactive';
  const response = await patch(`/api/users/${userPublicId}/status`, { status });
  invalidateRequestCache('users:');
  return mapUserFromApi(unwrapResponse(response));
}

export function exportUsersCsv(users, filename = 'users-export.csv') {
  const headers = ['Name', 'Username', 'Email', 'Role', 'Status', 'Phone'];
  const escape = (value) => {
    const text = String(value ?? '');
    return text.includes(',') || text.includes('"') || text.includes('\n')
      ? `"${text.replace(/"/g, '""')}"`
      : text;
  };
  const rows = users.map((user) => [
    user.name,
    user.username,
    user.email,
    user.role,
    user.status,
    user.phone,
  ]);
  const csv = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
