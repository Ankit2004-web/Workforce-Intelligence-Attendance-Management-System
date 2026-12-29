import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardExecutiveHeader,
  KpiCard,
  ChartCard,
  QuickActionCard,
} from '../../components';
import { getHrDashboardSummary, getHrDashboardCharts } from '../../services/dashboardService';
import { EMPLOYEES_UPDATED_EVENT } from '../../services/employeeService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { getKpiIcon } from './dashboardIcons';
import './dashboard-shared.css';
import './HRDashboardPage.css';

const KPI_ICONS = ['percent', 'alert', 'calendar', 'shield'];
const HEATMAP_SLOTS = ['9AM', '11AM', '1PM', '3PM', '5PM'];

const KPI_ROUTES = {
  totalEmployees: ROUTES.EMPLOYEES,
  pendingLeave: ROUTES.LEAVE_APPROVAL,
  activeToday: ROUTES.EMPLOYEES,
  departments: ROUTES.EMPLOYEES,
};

function getHeatmapColor(value) {
  if (value >= 93) return '#0E9F6E';
  if (value >= 88) return '#1F6FEB';
  if (value >= 83) return '#7C3AED';
  return '#F59E0B';
}

function resolveKpiChange(kpi, t) {
  if (kpi.changeKey) return t(kpi.changeKey, kpi.changeParams);
  return kpi.change;
}

function HRDashboardPage() {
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
        const { context, data: summaryData } = await getHrDashboardSummary();
        if (cancelled) return;

        setData(summaryData);
        setError('');
        setLoading(false);

        const fullData = await getHrDashboardCharts(context);
        if (cancelled) return;

        setData(fullData);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(getErrorMessage(err, 'Unable to load HR dashboard.'));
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

  if (loading) {
    return (
      <div className="dashboard hr-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.hrDashboard')} />
        <p className="dashboard__loading">{t('dashboard.loading')}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard hr-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.hrDashboard')} />
        <div className="auth-alert auth-alert--error" role="alert">
          {error || t('dashboard.loadDataError')}
        </div>
      </div>
    );
  }

  const departmentComparison = data.departmentComparison ?? [];
  const heatmap = data.heatmap ?? [];
  const complianceAlerts = data.complianceAlerts ?? [];
  const maxRate = Math.max(...departmentComparison.map((item) => item.rate), 1);
  const quickActions = data.quickActions.map((action) => ({
    ...action,
    label: t(action.labelKey),
  }));

  return (
    <div className="dashboard hr-dashboard">
      <DashboardExecutiveHeader title={t('dashboard.hrDashboard')} />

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
            onClick={() => {
              const path = KPI_ROUTES[kpi.id];
              if (path) navigate(path);
            }}
          />
        ))}
      </div>

      <div className="dashboard__actions">
        <QuickActionCard title={t('dashboard.quickActions')} actions={quickActions} />
      </div>

      <div className="dashboard__grid">
        <div className="dashboard__col-6">
          <ChartCard
            title={t('dashboard.departmentComparison')}
            subtitle={t('dashboard.departmentComparisonSubtitle')}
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
            {departmentComparison.length === 0 ? (
              <p className="hr-dashboard__empty">{t('dashboard.noDeptComparison')}</p>
            ) : (
              <div className="dash-bar-chart hr-dashboard__dept-chart">
                {departmentComparison.map((item) => (
                  <div key={item.dept} className="dash-bar-chart__item">
                    <span className="dash-bar-chart__value">{item.rate}%</span>
                    <div className="dash-bar-chart__bar-wrap">
                      <div
                        className="dash-bar-chart__bar dash-bar-chart__bar--accent"
                        style={{ height: `${(item.rate / maxRate) * 100}%` }}
                      />
                    </div>
                    <span className="dash-bar-chart__label">{item.dept.slice(0, 4)}</span>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>

        <div className="dashboard__col-6">
          <ChartCard title={t('dashboard.attendanceHeatmap')} subtitle={t('dashboard.attendanceHeatmapSubtitle')}>
            {heatmap.length === 0 ? (
              <p className="hr-dashboard__empty">{t('dashboard.noHeatmap')}</p>
            ) : (
              <div className="dash-heatmap">
                <div className="dash-heatmap__header">
                  <span />
                  {HEATMAP_SLOTS.map((slot) => (
                    <span key={slot}>{slot}</span>
                  ))}
                </div>
                {heatmap.map((row) => (
                  <div key={row.day} className="dash-heatmap__row">
                    <span className="dash-heatmap__day">{row.day}</span>
                    {row.slots.map((val, index) => (
                      <div
                        key={index}
                        className="dash-heatmap__cell"
                        style={{ backgroundColor: getHeatmapColor(val) }}
                        title={`${val}%`}
                      >
                        {val}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>

        <div className="dashboard__col-12">
          <ChartCard
            title={t('dashboard.complianceAlerts')}
            subtitle={t('dashboard.complianceAlertsSubtitle', { count: complianceAlerts.length })}
          >
            {complianceAlerts.length === 0 ? (
              <p className="hr-dashboard__empty">{t('dashboard.noComplianceAlerts')}</p>
            ) : (
              <div className="dash-alerts">
                {complianceAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`dash-alerts__item dash-alerts__item--${alert.severity}`}
                  >
                    <div className="dash-alerts__content">
                      <div className="dash-alerts__title">{alert.title}</div>
                      <div className="dash-alerts__meta">
                        {alert.dept} · {t('dashboard.severity')} {alert.severity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

export default HRDashboardPage;
