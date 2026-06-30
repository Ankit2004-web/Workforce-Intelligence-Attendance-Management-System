import { useState, useMemo, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeader } from '../../components';
import AttendanceCard, { AttendanceStatusCard } from '../../components/AttendanceCard';
import AttendanceTimeline from '../../components/AttendanceTimeline';
import AttendanceStatusBadge from '../../components/AttendanceStatusBadge';
import {
  fetchTodayAttendance,
  checkIn,
  checkOut,
  breakStart,
  breakEnd,
} from '../../services/attendanceService';
import { getAuthSession } from '../../services/authSession';
import { getErrorMessage, minutesToHoursLabel, toDateOnlyString } from '../../services/apiUtils';
import { requireEmployeePublicId, useEmployeeLink } from '../../hooks/useCurrentEmployee';
import EmployeeLinkNotice from '../../components/EmployeeLinkNotice';
import { useAttendanceLeaveRestriction } from '../../hooks/useAttendanceLeaveRestriction';
import { useTranslation } from '../../context/LanguageContext';
import {
  getBreakStateFromRecord,
  loadTodayAttendanceCache,
} from '../../utils/attendanceBreakState';
import { isWeeklyOff } from '../../utils/workCalendar';
import AttendanceNav from './AttendanceNav';
import './attendance-shared.css';
import './AttendanceDashboardPage.css';

const STATUS_DESC_KEYS = {
  Present: 'attendance.status.presentDesc',
  Late: 'attendance.status.lateDesc',
  Absent: 'attendance.status.absentDesc',
  'Half Day': 'attendance.status.halfDayDesc',
};

function formatTimeNow() {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function calculateDuration(startMs, endMs) {
  const diff = Math.max(0, endMs - startMs);
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}

function AttendanceDashboardPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const { hasEmployeeLink } = useEmployeeLink();
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [clock, setClock] = useState(formatTimeNow());
  const onApprovedLeave = useAttendanceLeaveRestriction();
  const isWeeklyOffDay = isWeeklyOff();

  const session = getAuthSession();
  const employeeName = session?.user?.name ?? 'Employee';
  const todayDate = toDateOnlyString();

  const breakState = useMemo(() => getBreakStateFromRecord(todayRecord), [todayRecord]);
  const isOnBreak = Boolean(todayRecord?.raw?.isOnBreak);

  const loadToday = useCallback(async ({ showLoading = false } = {}) => {
    if (showLoading) {
      setLoading(true);
    }

    try {
      const employeePublicId = requireEmployeePublicId();
      const cached = loadTodayAttendanceCache(employeePublicId);
      if (cached) {
        setTodayRecord(cached);
      }

      const today = await fetchTodayAttendance(employeePublicId);
      setTodayRecord(today);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, t('attendance.loadTodayError')));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (!hasEmployeeLink) {
      setLoading(false);
      return undefined;
    }

    loadToday({ showLoading: true });
  }, [hasEmployeeLink, loadToday, location.pathname]);

  useEffect(() => {
    if (!hasEmployeeLink) return undefined;

    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        loadToday();
      }
    };

    window.addEventListener('focus', refreshIfVisible);
    document.addEventListener('visibilitychange', refreshIfVisible);

    return () => {
      window.removeEventListener('focus', refreshIfVisible);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [hasEmployeeLink, loadToday]);

  useEffect(() => {
    const timer = setInterval(() => setClock(formatTimeNow()), 30000);
    return () => clearInterval(timer);
  }, []);

  const hasCheckedIn = Boolean(todayRecord?.raw?.checkInTime);
  const hasCheckedOut = Boolean(todayRecord?.raw?.checkOutTime);
  const checkInMs = todayRecord?.raw?.checkInTime
    ? new Date(todayRecord.raw.checkInTime).getTime()
    : null;

  const blockAttendance = (actionLabel) => {
    if (isWeeklyOffDay) {
      setActionMessage(t('attendance.blockedOnWeeklyOff', { action: actionLabel }));
      return;
    }
    setActionMessage(t('attendance.blockedOnLeave', { action: actionLabel }));
  };

  const handleCheckIn = async () => {
    if (isWeeklyOffDay) {
      blockAttendance(t('attendance.checkIn'));
      return;
    }
    if (onApprovedLeave) {
      blockAttendance(t('attendance.checkIn'));
      return;
    }
    setActionLoading(true);
    try {
      const employeePublicId = requireEmployeePublicId();
      const updated = await checkIn(employeePublicId);
      setTodayRecord(updated);
      setActionMessage(t('attendance.checkedInSuccess'));
    } catch (err) {
      setActionMessage(getErrorMessage(err, t('attendance.checkInFailed')));
    } finally {
      setActionLoading(false);
    }
  };

  const handleBreakStart = async () => {
    if (isWeeklyOffDay) {
      blockAttendance(t('attendance.breakStart'));
      return;
    }
    if (onApprovedLeave) {
      blockAttendance(t('attendance.breakStart'));
      return;
    }
    setActionLoading(true);
    try {
      const employeePublicId = requireEmployeePublicId();
      const updated = await breakStart(employeePublicId);
      setTodayRecord(updated);
      setActionMessage(t('attendance.breakStarted'));
    } catch (err) {
      setActionMessage(getErrorMessage(err, t('attendance.breakStartFailed')));
    } finally {
      setActionLoading(false);
    }
  };

  const handleBreakEnd = async () => {
    if (isWeeklyOffDay) {
      blockAttendance(t('attendance.breakEnd'));
      return;
    }
    if (onApprovedLeave) {
      blockAttendance(t('attendance.breakEnd'));
      return;
    }
    setActionLoading(true);
    try {
      const employeePublicId = requireEmployeePublicId();
      const updated = await breakEnd(employeePublicId);
      setTodayRecord(updated);
      setActionMessage(t('attendance.breakEnded'));
    } catch (err) {
      setActionMessage(getErrorMessage(err, t('attendance.breakEndFailed')));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (isWeeklyOffDay) {
      blockAttendance(t('attendance.checkOut'));
      return;
    }
    if (onApprovedLeave) {
      blockAttendance(t('attendance.checkOut'));
      return;
    }
    setActionLoading(true);
    try {
      const employeePublicId = requireEmployeePublicId();
      const updated = await checkOut(employeePublicId);
      setTodayRecord(updated);
      setActionMessage(t('attendance.checkedOutSuccess'));
    } catch (err) {
      setActionMessage(getErrorMessage(err, t('attendance.checkOutFailed')));
    } finally {
      setActionLoading(false);
    }
  };

  const workHours = useMemo(() => {
    if (hasCheckedOut && todayRecord?.raw?.workMinutes != null) {
      return minutesToHoursLabel(todayRecord.raw.workMinutes);
    }
    if (!checkInMs) return '0h 0m';

    let total = Date.now() - checkInMs;
    total -= (todayRecord?.raw?.breakMinutes ?? 0) * 60000;

    if (isOnBreak && breakState.breakStartMs) {
      total -= Date.now() - breakState.breakStartMs;
    }

    return calculateDuration(checkInMs, checkInMs + Math.max(0, total));
  }, [checkInMs, hasCheckedOut, todayRecord, isOnBreak, breakState.breakStartMs, clock]);

  const breakHours = useMemo(() => {
    if (isOnBreak && breakState.breakStartMs) {
      return calculateDuration(breakState.breakStartMs, Date.now());
    }
    if (todayRecord?.raw?.breakMinutes != null) {
      return minutesToHoursLabel(todayRecord.raw.breakMinutes);
    }
    return '0h 0m';
  }, [isOnBreak, breakState.breakStartMs, todayRecord, clock]);

  const currentStatus = useMemo(() => {
    if (todayRecord?.status) return todayRecord.status;
    if (hasCheckedOut) return 'Present';
    if (!hasCheckedIn) return 'Absent';
    return 'Present';
  }, [todayRecord, hasCheckedIn, hasCheckedOut]);

  const timelineEvents = [
    {
      id: 'checkIn',
      type: 'checkIn',
      label: t('attendance.checkIn'),
      time: todayRecord?.checkIn ?? null,
      completed: hasCheckedIn,
      active: hasCheckedIn && !hasCheckedOut,
      pending: !hasCheckedIn,
    },
    {
      id: 'breakStart',
      type: 'breakStart',
      label: t('attendance.breakStart'),
      time: breakState.breakStart,
      completed: Boolean(breakState.breakStart),
      active: isOnBreak,
      pending: hasCheckedIn && !breakState.breakStart && !isOnBreak,
    },
    {
      id: 'breakEnd',
      type: 'breakEnd',
      label: t('attendance.breakEnd'),
      time: breakState.breakEnd,
      completed: Boolean(breakState.breakEnd),
      active: false,
      pending: isOnBreak,
    },
    {
      id: 'checkOut',
      type: 'checkOut',
      label: t('attendance.checkOut'),
      time: todayRecord?.checkOut ?? null,
      completed: hasCheckedOut,
      active: false,
      pending: hasCheckedIn && !hasCheckedOut,
    },
  ];

  const canCheckIn = !isWeeklyOffDay && !onApprovedLeave && !hasCheckedIn && !hasCheckedOut && !actionLoading;
  const canBreakStart =
    !isWeeklyOffDay
    && !onApprovedLeave
    && hasCheckedIn
    && !isOnBreak
    && !hasCheckedOut
    && !actionLoading;
  const canBreakEnd =
    !isWeeklyOffDay
    && !onApprovedLeave
    && isOnBreak
    && !hasCheckedOut
    && !actionLoading;
  const canCheckOut = !isWeeklyOffDay && !onApprovedLeave && hasCheckedIn && !hasCheckedOut && !actionLoading;

  const shiftLabel = todayRecord?.shift ?? t('common.notAvailable');

  return (
    <div className="att-page attendance-dashboard-page">
      <PageHeader
        title={t('attendance.todayTitle')}
        subtitle={`${employeeName} · ${todayDate} · ${clock}`}
      />

      <AttendanceNav />

      {!hasEmployeeLink && <EmployeeLinkNotice />}

      {hasEmployeeLink && error && (
        <div className="auth-alert auth-alert--error attendance-dashboard-page__alert" role="alert">
          {error}
        </div>
      )}

      {onApprovedLeave && (
        <div className="auth-alert auth-alert--error attendance-dashboard-page__alert" role="alert">
          {t('attendance.disabledOnLeave')}
        </div>
      )}

      {hasEmployeeLink && isWeeklyOffDay && !onApprovedLeave && (
        <div className="auth-alert auth-alert--info attendance-dashboard-page__alert" role="status">
          {t('attendance.disabledOnWeeklyOff')}
        </div>
      )}

      {hasEmployeeLink && !onApprovedLeave && !isWeeklyOffDay && hasCheckedOut && (
        <div className="auth-alert auth-alert--info attendance-dashboard-page__alert" role="status">
          {t('attendance.completedForToday')}
        </div>
      )}

      {hasEmployeeLink && actionMessage && (
        <div className="attendance-dashboard-page__toast" role="status">
          {actionMessage}
        </div>
      )}

      {hasEmployeeLink && (loading ? (
        <p className="attendance-dashboard-page__loading">{t('attendance.loadingToday')}</p>
      ) : (
        <>
          <div className="att-kpi-grid">
            <AttendanceStatusCard status={currentStatus} />
            <AttendanceCard
              label={t('attendance.workHours')}
              value={workHours}
              subtext={t('attendance.workHoursSubtext')}
              variant="primary"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              }
            />
            <AttendanceCard
              label={t('attendance.breakHours')}
              value={breakHours}
              subtext={t('attendance.breakHoursSubtext')}
              variant="warning"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="10" y1="15" x2="10" y2="9" />
                  <line x1="14" y1="15" x2="14" y2="9" />
                </svg>
              }
            />
            <AttendanceCard
              label={t('attendance.shiftInfo')}
              value={shiftLabel}
              subtext={shiftLabel !== t('common.notAvailable') ? shiftLabel : t('attendance.noShiftAssigned')}
              variant="accent"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                </svg>
              }
            />
          </div>

          <div className="att-actions-grid">
            <button
              type="button"
              className="att-btn att-btn--success attendance-dashboard-page__action"
              onClick={handleCheckIn}
              disabled={!canCheckIn}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
              </svg>
              {t('attendance.checkIn')}
            </button>
            <button
              type="button"
              className="att-btn att-btn--warning attendance-dashboard-page__action"
              onClick={handleBreakStart}
              disabled={!canBreakStart}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="10" y1="15" x2="10" y2="9" />
                <line x1="14" y1="15" x2="14" y2="9" />
              </svg>
              {t('attendance.breakStart')}
            </button>
            <button
              type="button"
              className="att-btn att-btn--primary attendance-dashboard-page__action"
              onClick={handleBreakEnd}
              disabled={!canBreakEnd}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              {t('attendance.breakEnd')}
            </button>
            <button
              type="button"
              className="att-btn att-btn--danger attendance-dashboard-page__action"
              onClick={handleCheckOut}
              disabled={!canCheckOut}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
              </svg>
              {t('attendance.checkOut')}
            </button>
          </div>

          <div className="att-grid">
            <div className="att-card">
              <h3 className="att-card__title">{t('attendance.timeline')}</h3>
              <AttendanceTimeline events={timelineEvents} />
            </div>

            <div className="att-card attendance-dashboard-page__legend">
              <h3 className="att-card__title">{t('attendance.statusLegend')}</h3>
              <ul className="attendance-dashboard-page__status-list">
                {['Present', 'Late', 'Absent', 'Half Day'].map((status) => (
                  <li key={status}>
                    <AttendanceStatusBadge status={status} />
                    <span className="attendance-dashboard-page__status-desc">
                      {t(STATUS_DESC_KEYS[status])}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      ))}
    </div>
  );
}

export default AttendanceDashboardPage;
