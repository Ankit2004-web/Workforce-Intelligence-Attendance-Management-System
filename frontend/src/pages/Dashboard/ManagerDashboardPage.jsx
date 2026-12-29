import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardExecutiveHeader,
  KpiCard,
  ChartCard,
  QuickActionCard,
  NotificationWidget,
} from '../../components';
import { getManagerDashboardSummary, getManagerDashboardCharts } from '../../services/dashboardService';
import { EMPLOYEES_UPDATED_EVENT } from '../../services/employeeService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { getKpiIcon } from './dashboardIcons';
import './dashboard-shared.css';
import './ManagerDashboardPage.css';

const KPI_ICONS = ['users', 'clock', 'pending', 'calendar'];

function resolveKpiChange(kpi, t) {
  if (kpi.changeKey) return t(kpi.changeKey, kpi.changeParams);
  return kpi.change;
}

function ManagerDashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [directoryVersion, setDirectoryVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setDirectoryVersion((value) => value + 1);
    window.addEventListener(EMPLOYEES_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(EMPLOYEES_UPDATED_EVENT, refresh);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      try {
        const { context, data: summaryData } = await getManagerDashboardSummary();
        if (cancelled) return;

        setData(summaryData);
        setError('');
        setLoading(false);

        const fullData = await getManagerDashboardCharts(context);
        if (cancelled) return;

        setData(fullData);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(getErrorMessage(err, 'Unable to load manager dashboard.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [directoryVersion]);

  const approvalQueue = useMemo(() => {
    const pending = data?.pendingApprovals ?? [];
    return pending.map((item, index) => ({
      id: item.id ?? index,
      employee: item.employeeName ?? t('common.notAvailable'),
      typeKey: 'dashboard.type.leave',
      detail: `${item.fromDate}–${item.toDate} · ${item.leaveType}`,
      priorityKey: 'dashboard.priority.medium',
    }));
  }, [data?.pendingApprovals, t]);

  const teamTrend = data?.teamAttendance ?? data?.teamTrend ?? [];
  const teamPerformance = data?.teamPerformance ?? [];
  const maxRate = Math.max(...teamTrend.map((item) => item.rate ?? item.hours ?? 0), 1);

  if (loading) {
    return (
      <div className="dashboard manager-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.teamDashboard')} />
        <p className="dashboard__loading">{t('dashboard.loading')}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard manager-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.teamDashboard')} />
        <div className="auth-alert auth-alert--error" role="alert">
          {error || t('dashboard.loadDataError')}
        </div>
      </div>
    );
  }

  const quickActions = data.quickActions.map((action) => ({
    ...action,
    label: t(action.labelKey),
  }));

  return (
    <div className="dashboard manager-dashboard">
      <DashboardExecutiveHeader title={t('dashboard.teamDashboard')} />

      <div className="dashboard__kpi-grid">
        {data.kpis.map((kpi, index) => (
          <KpiCard
            key={kpi.id}
            label={t(kpi.labelKey)}
            value={kpi.value}
            change={resolveKpiChange(kpi, t)}
            changeType={kpi.changeType}
            variant={kpi.variant}
            icon={getKpiIcon(KPI_ICONS[index])}
          />
        ))}
      </div>

      <div className="dashboard__actions">
        <QuickActionCard title={t('dashboard.quickActions')} actions={quickActions} />
      </div>

      <div className="dashboard__grid">
        <div className="dashboard__col-8">
          <ChartCard
            title={t('dashboard.teamAttendanceTrend')}
            subtitle={t('dashboard.teamAttendanceTrendSubtitle')}
            action={(
              <button
                type="button"
                className="chart-card__link"
                onClick={() => navigate(ROUTES.REPORTS_ATTENDANCE)}
              >
                {t('common.export')}
              </button>
            )}
          >
            {teamTrend.length === 0 ? (
              <p className="manager-dashboard__empty">{t('dashboard.noTeamTrend')}</p>
            ) : (
              <div className="dash-bar-chart">
                {teamTrend.map((item) => {
                  const value = item.rate ?? item.hours ?? 0;
                  const label = item.week ?? item.day ?? t('common.notAvailable');
                  return (
                    <div key={label} className="dash-bar-chart__item">
                      <span className="dash-bar-chart__value">
                        {item.rate != null ? `${item.rate}%` : `${value}h`}
                      </span>
                      <div className="dash-bar-chart__bar-wrap">
                        <div
                          className="dash-bar-chart__bar dash-bar-chart__bar--success"
                          style={{ height: `${(value / maxRate) * 100}%` }}
                        />
                      </div>
                      <span className="dash-bar-chart__label">{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </ChartCard>
        </div>

        <div className="dashboard__col-4">
          <ChartCard
            title={t('dashboard.approvalQueue')}
            subtitle={t('dashboard.approvalQueueSubtitle', { count: approvalQueue.length })}
            action={(
              <button
                type="button"
                className="chart-card__link"
                onClick={() => navigate(ROUTES.LEAVE_APPROVAL)}
              >
                {t('dashboard.reviewAll')}
              </button>
            )}
          >
            {approvalQueue.length === 0 ? (
              <p className="manager-dashboard__empty">{t('dashboard.noPendingApprovals')}</p>
            ) : (
              <div className="dash-queue">
                {approvalQueue.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="dash-queue__item dash-queue__item--clickable"
                    onClick={() => navigate(ROUTES.LEAVE_APPROVAL)}
                  >
                    <div className="dash-queue__info">
                      <div className="dash-queue__name">{item.employee}</div>
                      <div className="dash-queue__detail">
                        {t(item.typeKey)} · {item.detail}
                      </div>
                    </div>
                    <span className={`dash-queue__badge dash-queue__badge--medium`}>
                      {t(item.priorityKey)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </ChartCard>
        </div>

        <div className="dashboard__col-12">
          <ChartCard title={t('dashboard.teamPerformance')} subtitle={t('dashboard.teamPerformanceSubtitle')}>
            {teamPerformance.length === 0 ? (
              <p className="manager-dashboard__empty">{t('dashboard.noTeamPerformance')}</p>
            ) : (
              <div className="dash-performance">
                {teamPerformance.map((member) => (
                  <div key={member.id ?? member.name} className="dash-performance__row">
                    <span className="dash-performance__name">{member.name}</span>
                    <div className="dash-performance__bar-track">
                      <div
                        className="dash-performance__bar-fill"
                        style={{ width: `${member.attendance}%` }}
                      />
                    </div>
                    <span className="dash-performance__score">{member.attendance}%</span>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>

        <div className="dashboard__col-6">
          <NotificationWidget
            title={t('dashboard.recentNotifications')}
            notifications={data.notifications ?? []}
            onViewAll={() => navigate(ROUTES.NOTIFICATIONS)}
          />
        </div>

        <div className="dashboard__col-6">
          <ChartCard
            title={t('dashboard.reportSummary')}
            subtitle={t('dashboard.reportSummarySubtitle')}
            action={(
              <button
                type="button"
                className="chart-card__link"
                onClick={() => navigate(ROUTES.REPORTS_ATTENDANCE)}
              >
                {t('dashboard.fullReport')}
              </button>
            )}
          >
            {(data.reportSummary?.items ?? []).length === 0 ? (
              <p className="manager-dashboard__empty">{t('dashboard.noReportSummary')}</p>
            ) : (
              <div className="manager-dashboard__reports">
                {data.reportSummary.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="manager-dashboard__report-item"
                    onClick={() => navigate(item.to)}
                  >
                    <div className="manager-dashboard__report-copy">
                      <span className="manager-dashboard__report-label">{t(item.labelKey)}</span>
                      {item.detailKey && (
                        <span className="manager-dashboard__report-detail">
                          {t(item.detailKey, item.detailParams)}
                        </span>
                      )}
                    </div>
                    <span className="manager-dashboard__report-value">{item.value}</span>
                  </button>
                ))}
              </div>
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

export default ManagerDashboardPage;
