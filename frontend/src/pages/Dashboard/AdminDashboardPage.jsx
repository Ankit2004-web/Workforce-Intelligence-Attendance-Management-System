import { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { KpiCard, DashboardExecutiveHeader } from '../../components';
import { getAdminDashboardSummary, getAdminDashboardCharts } from '../../services/dashboardService';
import { EMPLOYEES_UPDATED_EVENT } from '../../services/employeeService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { getKpiIcon } from './dashboardIcons';
import './dashboard-shared.css';
import './AdminDashboardPage.css';

const AdminDashboardInsights = lazy(() => import('./AdminDashboardInsights'));

const KPI_CONFIG = [
  { id: 'employees', labelKey: 'dashboard.kpi.totalEmployees', icon: 'users', variant: 'primary', route: ROUTES.EMPLOYEES },
  { id: 'presentToday', labelKey: 'dashboard.kpi.presentToday', icon: 'server', variant: 'success', route: ROUTES.REPORTS_ATTENDANCE },
  { id: 'onLeave', labelKey: 'dashboard.kpi.onLeaveToday', icon: 'calendar', variant: 'warning', route: ROUTES.LEAVE_APPROVAL },
  { id: 'pendingApprovals', labelKey: 'dashboard.kpi.pendingApprovals', icon: 'alert', variant: 'danger', route: ROUTES.LEAVE_APPROVAL },
  { id: 'departments', labelKey: 'dashboard.kpi.departments', icon: 'bell', variant: 'accent', route: ROUTES.EMPLOYEES },
];

function resolveKpiValue(configId, data) {
  const overview = data.charts?.attendanceOverview ?? {};
  const kpis = data.kpis ?? [];
  const getKpi = (id) => kpis.find((k) => k.id === id)?.value;

  switch (configId) {
    case 'employees':
      return getKpi('totalEmployees') ?? '—';
    case 'presentToday':
      return overview.present != null ? String(overview.present) : getKpi('activeToday') ?? '—';
    case 'onLeave':
      return overview.onLeave != null ? String(overview.onLeave) : '0';
    case 'pendingApprovals':
      return String(data.pendingApprovals?.totalCount ?? getKpi('pendingLeave') ?? 0);
    case 'departments':
      return getKpi('departments') ?? '—';
    default:
      return '—';
  }
}

function resolveKpiTrend(configId, data, t) {
  const total = Number(data.kpis?.find((k) => k.id === 'totalEmployees')?.value ?? 0);
  const overview = data.charts?.attendanceOverview ?? {};

  switch (configId) {
    case 'presentToday': {
      if (!total || overview.present == null) return t('dashboard.kpi.activeEmployment');
      const pct = Math.round((overview.present / total) * 100);
      return `${pct}% ${t('dashboard.kpi.ofWorkforce')}`;
    }
    case 'pendingApprovals':
      return data.pendingApprovals?.totalCount
        ? t('dashboard.kpi.awaitingApproval')
        : t('dashboard.kpi.nonePending');
    case 'onLeave':
      return overview.onLeave ? t('dashboard.kpi.approvedLeaveToday') : t('dashboard.kpi.noLeaveToday');
    default:
      return t('dashboard.kpi.fromDatabase');
  }
}

function formatLastSync(minutesAgo, t) {
  if (minutesAgo <= 0) return t('dashboard.lastSyncJustNow');
  if (minutesAgo === 1) return t('dashboard.lastSyncOneMin');
  return t('dashboard.lastSyncMins', { count: minutesAgo });
}

function AdminDashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadedAt, setLoadedAt] = useState(null);
  const [syncTick, setSyncTick] = useState(0);

  const [chartsLoading, setChartsLoading] = useState(false);
  const [directoryVersion, setDirectoryVersion] = useState(0);

  useEffect(() => {
    if (!loadedAt) return undefined;
    const id = setInterval(() => setSyncTick((n) => n + 1), 60000);
    return () => clearInterval(id);
  }, [loadedAt]);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setChartsLoading(true);
      try {
        const { context, data: summaryData } = await getAdminDashboardSummary();
        if (cancelled) return;

        setData(summaryData);
        setLoadedAt(Date.now());
        setError('');
        setLoading(false);

        const fullData = await getAdminDashboardCharts(context);
        if (cancelled) return;

        setData(fullData);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(getErrorMessage(err, 'Unable to load admin dashboard.'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setChartsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [directoryVersion]);

  useEffect(() => {
    const refresh = () => setDirectoryVersion((value) => value + 1);
    window.addEventListener(EMPLOYEES_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(EMPLOYEES_UPDATED_EVENT, refresh);
  }, []);

  const lastSyncMinutes = useMemo(() => {
    if (!loadedAt) return 0;
    return Math.max(0, Math.floor((Date.now() - loadedAt) / 60000));
  }, [loadedAt, syncTick, loading, data]);

  const systemHealthStatus = useMemo(() => {
    const primary = data?.systemHealth?.find((s) => s.service === 'WFIMS API');
    if (!primary) return 'healthy';
    return primary.status === 'down' ? 'down' : primary.status === 'warning' ? 'warning' : 'healthy';
  }, [data?.systemHealth]);

  if (loading) {
    return (
      <div className="dashboard admin-dashboard enterprise-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.adminDashboard')} />
        <p className="dashboard__loading">{t('dashboard.loading')}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard admin-dashboard enterprise-dashboard">
        <DashboardExecutiveHeader title={t('dashboard.adminDashboard')} />
        <div className="auth-alert auth-alert--error" role="alert">
          {error || t('dashboard.loadDataError')}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard admin-dashboard enterprise-dashboard">
      <DashboardExecutiveHeader
        title={t('dashboard.adminDashboard')}
        systemHealthStatus={systemHealthStatus}
        lastSyncLabel={formatLastSync(lastSyncMinutes, t)}
      />

      <div className="enterprise-dashboard__kpi-row">
        {KPI_CONFIG.map((config) => (
          <KpiCard
            key={config.id}
            className="enterprise-dashboard__kpi"
            label={t(config.labelKey)}
            value={resolveKpiValue(config.id, data)}
            change={resolveKpiTrend(config.id, data, t)}
            changeType={config.id === 'pendingApprovals' && data.pendingApprovals?.totalCount ? 'negative' : 'neutral'}
            variant={config.variant}
            icon={getKpiIcon(config.icon)}
            onClick={() => navigate(config.route)}
          />
        ))}
      </div>

      <Suspense fallback={null}>
        <AdminDashboardInsights
          charts={data.charts}
          auditAlerts={data.auditAlerts ?? []}
          chartsLoading={chartsLoading}
          pendingApprovals={data.pendingApprovals}
          onNavigate={navigate}
        />
      </Suspense>
    </div>
  );
}

export default AdminDashboardPage;
