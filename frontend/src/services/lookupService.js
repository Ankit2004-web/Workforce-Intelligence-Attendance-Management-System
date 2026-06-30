import { get } from './apiClient';
import { unwrapResponse } from './apiUtils';
import { mapShiftFromApi } from '../mappers/apiMappers';
import { getCachedRequest } from './requestCache';

const LOOKUP_CACHE_TTL_MS = 10 * 60_000;

export async function fetchDepartments() {
  return getCachedRequest('lookup:departments', LOOKUP_CACHE_TTL_MS, async () => {
    const response = await get('/api/lookup/departments');
    return unwrapResponse(response);
  });
}

export async function fetchLocations() {
  return getCachedRequest('lookup:locations', LOOKUP_CACHE_TTL_MS, async () => {
    const response = await get('/api/lookup/locations');
    return unwrapResponse(response);
  });
}

export async function fetchLeaveTypes() {
  return getCachedRequest('lookup:leave-types', LOOKUP_CACHE_TTL_MS, async () => {
    const response = await get('/api/lookup/leave-types');
    return unwrapResponse(response);
  });
}

export async function fetchShiftTemplates() {
  return getCachedRequest('lookup:shifts', LOOKUP_CACHE_TTL_MS, async () => {
    const response = await get('/api/shifts');
    return unwrapResponse(response).map(mapShiftFromApi);
  });
}

export async function fetchLookups() {
  const [departments, locations, leaveTypes, shifts] = await Promise.all([
    fetchDepartments(),
    fetchLocations(),
    fetchLeaveTypes(),
    fetchShiftTemplates(),
  ]);
  return { departments, locations, leaveTypes, shifts };
}
