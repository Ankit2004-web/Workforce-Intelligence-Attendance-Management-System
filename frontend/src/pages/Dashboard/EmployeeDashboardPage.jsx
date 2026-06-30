import { useMemo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardExecutiveHeader,
  KpiCard,
  ChartCard,
  NotificationWidget,
  QuickActionCard,
} from '../../components';
import { getEmployeeDashboardData } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/apiUtils';
import { useAttendanceLeaveRestriction } from '../../hooks/useAttendanceLeaveRestriction';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { getKpiIcon } from './dashboardIcons';
import './dashboard-shared.css';
import './EmployeeDashboardPage.css';

const KPI_ICONS = ['status', 'percent', 'calendar', 'pending'];

const ATTENDANCE_STATUS_KEYS = {
  Present: 'enum.attendance.present',
  Late: 'enum.attendance.late',
  Absent: 'enum.attendance.absent',
  'Half Day': 'enum.attendance.halfDay',
  'On Leave': 'enum.attendance.onLeave',
};

function resolveKpiValue(kpi, t) {
  if (kpi.valueKey) return t(kpi.valueKey, kpi.valueParams);
  if (kpi.value && ATTENDANCE_STATUS_KEYS[kpi.value]) return t(ATTENDANCE_STATUS_KEYS[kpi.value]);
  return kpi.value;
}

function resolveKpiChange(kpi, t) {
  if (kpi.changeKey) return t(kpi.changeKey, kpi.changeParams);
  return kpi.change;
}

function EmployeeDashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const onApprovedLeave = useAttendanceLeaveRestriction();

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      try {
        const dashboardData = await getEmployeeDashboardData();
        if (!cancelled) {
          setData(dashboardData);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(getErrorMessage(err, t('dashboard.loadError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const quickActions = useMemo(() => {
    if (!data?.quickActions) return [];
    const actions = data.quickActions.map((action) => ({
      ...action,
      label: t(action.labelKey),
    }));
    if (!onApprovedLeave) return actions;
    return actions.map((action) => {
      if (action.id === 'checkIn' || action.id === 'checkOut') {
        return { ...action, disabled: true };
      }
      return action;
    });
  }, [data?.quickActions, onApprovedLeave, t]);

  const maxHours = useMemo(() => {
    const hours = data?.weeklyAttendance?.map((item) => item.hours) ?? [0];
    return Math.max(...hours, 1);
  }, [data?.weeklyAttendance]);

  const handleQuickAction = (action) => {
    if (action.disabled) return;
    if (action.id === 'checkIn' || action.id === 'checkOut') {
      navigate(ROUTES.ATTENDANCE);
      return;
    }
    if (action.id === 'applyLeave') {
      navigate(ROUTES.LEAVE_APPLY);
    }
  };

  if (loading) {
    return (
      <div className="dashboard employee-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.myDashboard')} />
        <p className="dashboard__loading">{t('dashboard.loading')}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard employee-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.myDashboard')} />
        <div className="auth-alert auth-alert--error" role="alert">
          {error || t('dashboard.loadDataError')}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard employee-dashboard">
      <DashboardExecutiveHeader title={t('dashboard.myDashboard')} />

      {onApprovedLeave && (
        <div className="auth-alert auth-alert--error employee-dashboard__leave-alert" role="alert">
          {t('dashboard.onApprovedLeaveAlert')}
        </div>
      )}

      <div className="dashboard__kpi-grid">
        {data.kpis.map((kpi, index) => (
          <KpiCard
            key={kpi.id}
            label={t(kpi.labelKey)}
            value={resolveKpiValue(kpi, t)}
            change={resolveKpiChange(kpi, t)}
            changeType={kpi.changeType}
            variant={kpi.variant}
            icon={getKpiIcon(KPI_ICONS[index])}
          />
        ))}
      </div>

      <div className="dashboard__actions">
        <QuickActionCard
          title={t('dashboard.quickActions')}
          actions={quickActions}
          onAction={handleQuickAction}
        />
      </div>

      <div className="dashboard__grid">
        <div className="dashboard__col-8">
          <ChartCard
            title={t('dashboard.weeklyAttendance')}
            subtitle={t('dashboard.weeklyAttendanceSubtitle')}
            action={(
              <button
                type="button"
                className="chart-card__link"
                onClick={() => navigate(ROUTES.ATTENDANCE_HISTORY)}
              >
                {t('dashboard.viewDetails')}
              </button>
            )}
          >
            <div className="dash-bar-chart">
              {data.weeklyAttendance.map((item) => (
                <div key={item.day} className="dash-bar-chart__item">
                  <span className="dash-bar-chart__value">
                    {item.present ? `${item.hours}h` : t('common.notAvailable')}
                  </span>
                  <div className="dash-bar-chart__bar-wrap">
                    <div
                      className={`dash-bar-chart__bar ${!item.present ? 'dash-bar-chart__bar--muted' : ''}`}
                      style={{ height: `${(item.hours / maxHours) * 100}%` }}
                    />
                  </div>
                  <span className="dash-bar-chart__label">{item.day}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        <div className="dashboard__col-4">
          <ChartCard title={t('dashboard.todayTimeline')} subtitle={t('dashboard.todayTimelineSubtitle')}>
            <div className="dash-timeline">
              {data.timeline.map((item) => (
                <div key={`${item.eventKey}-${item.time}`} className="dash-timeline__item">
                  <div
                    className={`dash-timeline__dot ${
                      item.type === 'success'
                        ? 'dash-timeline__dot--success'
                        : item.type === 'pending'
                          ? 'dash-timeline__dot--pending'
                          : ''
                    }`}
                  >
                    {item.type === 'success' && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                  <div className="dash-timeline__content">
                    <div className="dash-timeline__event">{t(item.eventKey)}</div>
                    <div className="dash-timeline__time">{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        <div className="dashboard__col-6">
          <ChartCard title={t('dashboard.leaveBalance')} subtitle={t('dashboard.leaveBalanceSubtitle')}>
            <div className="dash-leave-balance">
              {data.leaveBalance.map((item) => (
                <div key={item.type} className="dash-leave-balance__item">
                  <div className="dash-leave-balance__header">
                    <span className="dash-leave-balance__type">{item.type}</span>
                    <span className="dash-leave-balance__count">
                      {t('dashboard.leaveBalanceDays', { remaining: item.total - item.used, total: item.total })}
                    </span>
                  </div>
                  <div className="dash-leave-balance__track">
                    <div
                      className={`dash-leave-balance__fill dash-leave-balance__fill--${item.color}`}
                      style={{
                        width: `${item.total ? ((item.total - item.used) / item.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        <div className="dashboard__col-6">
          <NotificationWidget title={t('dashboard.recentNotifications')} notifications={data.notifications} />
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboardPage;
