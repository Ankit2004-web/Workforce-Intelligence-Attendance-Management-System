import { toDateOnlyString } from '../services/apiUtils';

const CACHE_KEY = 'wfm_attendance_today';

export const EMPTY_BREAK_STATE = {
  breakStart: null,
  breakEnd: null,
  breakStartMs: null,
  isOnBreak: false,
};

function formatBreakTime(iso) {
  if (!iso) return null;
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return null;
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function getBreakStateFromRecord(record) {
  const raw = record?.raw;
  if (!raw) {
    return EMPTY_BREAK_STATE;
  }

  const isOnBreak = Boolean(raw.isOnBreak);
  const breakStartTime = raw.breakStartTime ?? null;
  const breakEndTime = raw.breakEndTime ?? null;

  if (!breakStartTime && !isOnBreak) {
    return EMPTY_BREAK_STATE;
  }

  const breakStartMs = breakStartTime ? new Date(breakStartTime).getTime() : null;
  if (breakStartMs != null && Number.isNaN(breakStartMs)) {
    return EMPTY_BREAK_STATE;
  }

  return {
    breakStart: formatBreakTime(breakStartTime),
    breakEnd: formatBreakTime(breakEndTime),
    breakStartMs,
    isOnBreak,
  };
}

export function getTodayAttendanceCacheKey(employeePublicId) {
  return `${employeePublicId}:${toDateOnlyString()}`;
}

export function saveTodayAttendanceCache(employeePublicId, record) {
  if (!employeePublicId || !record) return;
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        cacheKey: getTodayAttendanceCacheKey(employeePublicId),
        record,
        savedAt: new Date().toISOString(),
      }),
    );
  } catch {
    // sessionStorage may be unavailable
  }
}

export function loadTodayAttendanceCache(employeePublicId) {
  if (!employeePublicId) return null;
  try {
    const stored = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
    if (stored?.cacheKey === getTodayAttendanceCacheKey(employeePublicId) && stored.record) {
      return stored.record;
    }
  } catch {
    return null;
  }
  return null;
}

export function clearTodayAttendanceCache() {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}
