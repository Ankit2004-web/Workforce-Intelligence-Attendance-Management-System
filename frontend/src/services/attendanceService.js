import { get, post } from './apiClient';
import { unwrapResponse } from './apiUtils';
import {
  saveTodayAttendanceCache,
  loadTodayAttendanceCache,
  clearTodayAttendanceCache,
} from '../utils/attendanceBreakState';
import {
  mapAttendanceFromApi,
  mapAttendanceCorrectionFromApi,
} from '../mappers/apiMappers';

function cacheAttendanceRecord(employeePublicId, record) {
  if (record) {
    saveTodayAttendanceCache(employeePublicId, record);
  }
}

export async function fetchTodayAttendance(employeePublicId) {
  try {
    const response = await get(`/api/attendance/today/${employeePublicId}`);
    const mapped = mapAttendanceFromApi(unwrapResponse(response));
    cacheAttendanceRecord(employeePublicId, mapped);
    return mapped;
  } catch (error) {
    if (error.response?.status === 404) {
      clearTodayAttendanceCache();
      return null;
    }
    const cached = loadTodayAttendanceCache(employeePublicId);
    if (cached) return cached;
    throw error;
  }
}
export async function fetchAttendanceHistory(employeePublicId, from, to) {
  const response = await get(`/api/attendance/history/${employeePublicId}`, {
    params: { from, to },
  });
  return unwrapResponse(response).map(mapAttendanceFromApi);
}

export async function fetchAllAttendanceHistory(from, to, employeePublicId) {
  const params = { from, to };
  if (employeePublicId) {
    params.employeePublicId = employeePublicId;
  }

  const response = await get('/api/attendance/history', { params });
  const records = unwrapResponse(response).map(mapAttendanceFromApi);
  return records.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function persistAttendanceAction(employeePublicId, response) {
  const mapped = mapAttendanceFromApi(unwrapResponse(response));
  cacheAttendanceRecord(employeePublicId, mapped);
  return mapped;
}

export async function checkIn(employeePublicId, locationNote) {
  const response = await post('/api/attendance/check-in', {
    employeePublicId,
    checkInTime: new Date().toISOString(),
    locationNote: locationNote ?? 'Web Portal',
    deviceInfo: navigator.userAgent,
  });
  return persistAttendanceAction(employeePublicId, response);
}

export async function checkOut(employeePublicId) {
  const response = await post('/api/attendance/check-out', {
    employeePublicId,
    checkOutTime: new Date().toISOString(),
    deviceInfo: navigator.userAgent,
  });
  return persistAttendanceAction(employeePublicId, response);
}

export async function breakStart(employeePublicId) {
  const response = await post('/api/attendance/break-start', {
    employeePublicId,
    eventTime: new Date().toISOString(),
    deviceInfo: navigator.userAgent,
  });
  return persistAttendanceAction(employeePublicId, response);
}

export async function breakEnd(employeePublicId) {
  const response = await post('/api/attendance/break-end', {
    employeePublicId,
    eventTime: new Date().toISOString(),
    deviceInfo: navigator.userAgent,
  });
  return persistAttendanceAction(employeePublicId, response);
}
export async function fetchPendingCorrections() {
  const response = await get('/api/attendance/corrections/pending');
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.corrections ?? []);
  return items.map(mapAttendanceCorrectionFromApi);
}

export async function approveCorrection(correctionId) {
  const response = await post(`/api/attendance/corrections/${correctionId}/approve`);
  return unwrapResponse(response);
}

export async function rejectCorrection(correctionId, reason) {
  const response = await post(`/api/attendance/corrections/${correctionId}/reject`, { reason });
  return unwrapResponse(response);
}
