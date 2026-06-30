import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { ChartCard } from '../../components';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';

const COLORS = {
  primary: '#2563EB',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  slate: '#94A3B8',
};

const PIE_PALETTE = ['#2563EB', '#22C55E', '#F59E0B', '#EF4444', '#7C3AED', '#64748B'];

function PanelEmpty({ message }) {
  return <p className="enterprise-dash__empty">{message}</p>;
}

function WorkforceBar({ label, value, total, color }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="enterprise-dash__workforce-row">
      <div className="enterprise-dash__workforce-head">
        <span className="enterprise-dash__workforce-label">{label}</span>
        <span className="enterprise-dash__workforce-count">{value}</span>
      </div>
      <div className="enterprise-dash__workforce-track">
        <div
          className="enterprise-dash__workforce-fill"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function AdminDashboardInsights({ charts, auditAlerts, pendingApprovals, onNavigate, chartsLoading = false }) {
  const { t } = useTranslation();
  const { gridStroke, axisColor, tooltipStyle } = useChartTheme();

  const overview = charts?.attendanceOverview ?? {};
  const trendData = charts?.attendanceTrend ?? [];
  const leaveAnalytics = charts?.leaveAnalytics ?? {};
  const deptData = (charts?.departmentDistribution ?? []).map((item, index) => ({
    name: item.department,
    value: item.count,
    color: PIE_PALETTE[index % PIE_PALETTE.length],
  }));

  const leaveBarData = [
    { name: t('dashboard.chart.approved'), count: leaveAnalytics.approved ?? 0, fill: COLORS.success },
    { name: t('dashboard.chart.pending'), count: leaveAnalytics.pending ?? 0, fill: COLORS.warning },
    { name: t('dashboard.chart.rejected'), count: leaveAnalytics.rejected ?? 0, fill: COLORS.danger },
  ];

  const workforceTotal = Math.max(
    (overview.present ?? 0) + (overview.absent ?? 0) + (overview.onLeave ?? 0) + (overview.late ?? 0),
    1,
  );

  const leaveItems = pendingApprovals?.leaveRequests ?? [];
  const correctionItems = pendingApprovals?.attendanceCorrections ?? [];
  const shiftItems = pendingApprovals?.shiftRequests ?? [];

  return (
    <div className="enterprise-dash__grid">
      {chartsLoading && (
        <p className="enterprise-dash__loading" role="status">{t('dashboard.loading')}</p>
      )}
      <div className="enterprise-dash__row enterprise-dash__row--70-30">
        <ChartCard
          title={t('dashboard.chart.attendanceTrend')}
          subtitle={t('dashboard.chart.attendanceTrendSubtitle')}
          action={(
            <button type="button" className="chart-card__link" onClick={() => onNavigate(ROUTES.REPORTS_ATTENDANCE)}>
              {t('dashboard.viewDetails')}
            </button>
          )}
        >
          {trendData.length === 0 ? (
            <PanelEmpty message={t('dashboard.chart.noTrendData')} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, t('dashboard.chart.rate')]} />
                <Line type="monotone" dataKey="rate" stroke={COLORS.primary} strokeWidth={2} dot={{ r: 3, fill: COLORS.primary }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title={t('dashboard.workforceSummary')} subtitle={t('dashboard.workforceSummarySubtitle')}>
          <div className="enterprise-dash__workforce">
            <WorkforceBar label={t('dashboard.chart.present')} value={overview.present ?? 0} total={workforceTotal} color={COLORS.success} />
            <WorkforceBar label={t('dashboard.chart.absent')} value={overview.absent ?? 0} total={workforceTotal} color={COLORS.danger} />
            <WorkforceBar label={t('dashboard.chart.onLeave')} value={overview.onLeave ?? 0} total={workforceTotal} color={COLORS.warning} />
            <WorkforceBar label={t('dashboard.chart.late')} value={overview.late ?? 0} total={workforceTotal} color={COLORS.slate} />
          </div>
        </ChartCard>
      </div>

      <div className="enterprise-dash__row enterprise-dash__row--50-50">
        <ChartCard title={t('dashboard.chart.leaveAnalytics')} subtitle={t('dashboard.chart.leaveAnalyticsSubtitle')}>
          {!leaveBarData.some((item) => item.count > 0) ? (
            <PanelEmpty message={t('dashboard.chart.noLeaveData')} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={leaveBarData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title={t('dashboard.chart.employeeDistribution')} subtitle={t('dashboard.chart.employeeDistributionSubtitle')}>
          {deptData.length === 0 ? (
            <PanelEmpty message={t('dashboard.chart.noDeptData')} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={deptData} cx="50%" cy="50%" innerRadius={52} outerRadius={88} dataKey="value" paddingAngle={2}>
                  {deptData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="#fff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="enterprise-dash__row enterprise-dash__row--60-40">
        <ChartCard
          title={t('dashboard.recentActivities')}
          subtitle={t('dashboard.auditAlertsSubtitle', { count: auditAlerts.length })}
          action={(
            <button type="button" className="chart-card__link" onClick={() => onNavigate(ROUTES.NOTIFICATIONS)}>
              {t('dashboard.viewAllAlerts')}
            </button>
          )}
        >
          {auditAlerts.length === 0 ? (
            <PanelEmpty message={t('dashboard.noAuditAlerts')} />
          ) : (
            <ul className="enterprise-dash__timeline">
              {auditAlerts.map((alert) => (
                <li key={alert.id} className="enterprise-dash__timeline-item">
                  <span className={`enterprise-dash__timeline-dot enterprise-dash__timeline-dot--${alert.severity}`} />
                  <div className="enterprise-dash__timeline-body">
                    <p className="enterprise-dash__timeline-title">{alert.event}</p>
                    <p className="enterprise-dash__timeline-meta">
                      {t('dashboard.activityBy', { user: alert.user })} · {alert.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>

        <ChartCard
          title={t('dashboard.pendingApprovalsPanel')}
          subtitle={t('dashboard.pendingApprovalsSubtitle', {
            count: leaveItems.length + correctionItems.length + shiftItems.length,
          })}
          action={(
            <button type="button" className="chart-card__link" onClick={() => onNavigate(ROUTES.LEAVE_APPROVAL)}>
              {t('dashboard.reviewAll')}
            </button>
          )}
        >
          {leaveItems.length === 0 && correctionItems.length === 0 && shiftItems.length === 0 ? (
            <PanelEmpty message={t('dashboard.noPendingApprovals')} />
          ) : (
            <div className="enterprise-dash__approvals">
              {leaveItems.length > 0 && (
                <section className="enterprise-dash__approval-group">
                  <h4 className="enterprise-dash__approval-heading">{t('dashboard.pendingLeaveSection')}</h4>
                  <ul className="enterprise-dash__approval-list">
                    {leaveItems.map((item) => (
                      <li key={item.id}>
                        <button type="button" className="enterprise-dash__approval-item" onClick={() => onNavigate(ROUTES.LEAVE_APPROVAL)}>
                          <span className="enterprise-dash__approval-title">{item.title}</span>
                          <span className="enterprise-dash__approval-detail">{item.detail}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {correctionItems.length > 0 && (
                <section className="enterprise-dash__approval-group">
                  <h4 className="enterprise-dash__approval-heading">{t('dashboard.pendingCorrectionsSection')}</h4>
                  <ul className="enterprise-dash__approval-list">
                    {correctionItems.map((item) => (
                      <li key={item.id}>
                        <button type="button" className="enterprise-dash__approval-item" onClick={() => onNavigate(ROUTES.ATTENDANCE_APPROVAL)}>
                          <span className="enterprise-dash__approval-title">{item.title}</span>
                          <span className="enterprise-dash__approval-detail">{item.detail}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {shiftItems.length > 0 && (
                <section className="enterprise-dash__approval-group">
                  <h4 className="enterprise-dash__approval-heading">{t('dashboard.pendingShiftsSection')}</h4>
                  <ul className="enterprise-dash__approval-list">
                    {shiftItems.map((item) => (
                      <li key={item.id}>
                        <button type="button" className="enterprise-dash__approval-item" onClick={() => onNavigate(ROUTES.SHIFT_ASSIGNMENT)}>
                          <span className="enterprise-dash__approval-title">{item.title}</span>
                          <span className="enterprise-dash__approval-detail">{item.detail}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

export default AdminDashboardInsights;
