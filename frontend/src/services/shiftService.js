import { get, post } from './apiClient';
import { unwrapResponse } from './apiUtils';
import {
  mapShiftFromApi,
  mapShiftTemplateCardFromApi,
  mapShiftAssignmentFromApi,
  mapShiftCalendarEntryFromApi,
} from '../mappers/apiMappers';

export async function fetchShifts() {
  const response = await get('/api/shifts');
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.shifts ?? []);
  return items.map(mapShiftFromApi);
}

export async function fetchShiftTemplatesForCards() {
  const response = await get('/api/shifts');
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.shifts ?? []);
  return items.map(mapShiftTemplateCardFromApi);
}

export async function fetchShiftAssignments(params = {}) {
  const response = await get('/api/shifts/assignments', { params });
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.assignments ?? []);
  return items.map(mapShiftAssignmentFromApi);
}

export async function createShiftAssignment(payload) {
  const response = await post('/api/shifts/assignments', {
    employeePublicId: payload.employeePublicId,
    shiftPublicId: payload.shiftPublicId,
    effectiveFrom: payload.effectiveFrom,
    effectiveTo: payload.effectiveTo ?? payload.effectiveFrom,
    assignedByUserPublicId: payload.assignedByUserPublicId ?? undefined,
    notes: payload.notes ?? undefined,
  });
  return unwrapResponse(response);
}

export async function createShiftAssignments(payload) {
  const assignments = payload.assignments ?? [payload];
  const results = [];
  for (const item of assignments) {
    results.push(await createShiftAssignment(item));
  }
  return results;
}

export async function fetchShiftCalendar(params = {}) {
  const response = await get('/api/shifts/calendar', {
    params: {
      from: params.from,
      to: params.to,
    },
  });
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.entries ?? []);
  return items.map(mapShiftCalendarEntryFromApi);
}
