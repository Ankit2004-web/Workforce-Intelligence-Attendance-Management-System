import {
  PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { ChartCard } from '../../components';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useTranslation } from '../../context/LanguageContext';
import './DashboardAnalyticsCharts.css';

const COLORS = {
  primary: '#2563EB',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  accent: '#7C3AED',
  slate: '#94A3B8',
};

const PIE_PALETTE = ['#2563EB', '#22C55E', '#F59E0B', '#EF4444', '#7C3AED', '#06B6D4', '#EC4899', '#64748B'];

function ChartEmpty({ message }) {
  return (
    <div className="wfm-empty-state dashboard-analytics__empty">
      <div className="wfm-empty-state__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      </div>
      <p className="wfm-empty-state__title">{message}</p>
    </div>
  );
}

function DashboardAnalyticsCharts({ charts }) {
  const { t } = useTranslation();
  const { gridStroke, axisColor, tooltipStyle } = useChartTheme();

  if (!charts) return null;

  const { attendanceOverview, departmentDistribution, attendanceTrend, leaveAnalytics } = charts;

  const overviewData = [
    { name: t('dashboard.chart.present'), value: attendanceOverview?.present ?? 0, color: COLORS.success },
    { name: t('dashboard.chart.absent'), value: attendanceOverview?.absent ?? 0, color: COLORS.danger },
    { name: t('dashboard.chart.onLeave'), value: attendanceOverview?.onLeave ?? 0, color: COLORS.warning },
  ].filter((item) => item.value > 0);

  const deptData = (departmentDistribution ?? []).map((item, index) => ({
    name: item.department ?? item.name,
    value: item.count ?? item.value,
    color: PIE_PALETTE[index % PIE_PALETTE.length],
  }));

  const trendData = attendanceTrend ?? [];

  const leaveData = [
    { name: t('dashboard.chart.approved'), count: leaveAnalytics?.approved ?? 0, fill: COLORS.success },
    { name: t('dashboard.chart.pending'), count: leaveAnalytics?.pending ?? 0, fill: COLORS.warning },
    { name: t('dashboard.chart.rejected'), count: leaveAnalytics?.rejected ?? 0, fill: COLORS.danger },
  ];

  const overviewTotal = overviewData.reduce((sum, item) => sum + item.value, 0);
  const hasLeaveData = leaveData.some((item) => item.count > 0);

  return (
    <div className="dashboard-analytics">
      <div className="dashboard__col-6">
        <ChartCard
          title={t('dashboard.chart.attendanceOverview')}
          subtitle={t('dashboard.chart.attendanceOverviewSubtitle')}
        >
          {overviewTotal === 0 ? (
            <ChartEmpty message={t('dashboard.chart.noAttendanceData')} />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={overviewData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {overviewData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="dashboard__col-6">
        <ChartCard
          title={t('dashboard.chart.employeeDistribution')}
          subtitle={t('dashboard.chart.employeeDistributionSubtitle')}
        >
          {deptData.length === 0 ? (
            <ChartEmpty message={t('dashboard.chart.noDeptData')} />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={deptData}
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {deptData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="dashboard__col-8">
        <ChartCard
          title={t('dashboard.chart.attendanceTrend')}
          subtitle={t('dashboard.chart.attendanceTrendSubtitle')}
        >
          {trendData.length === 0 ? (
            <ChartEmpty message={t('dashboard.chart.noTrendData')} />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.primary} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={COLORS.primary} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, t('dashboard.chart.rate')]} />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke={COLORS.primary}
                  strokeWidth={2}
                  fill="url(#attendanceGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="dashboard__col-4">
        <ChartCard
          title={t('dashboard.chart.leaveAnalytics')}
          subtitle={t('dashboard.chart.leaveAnalyticsSubtitle')}
        >
          {!hasLeaveData ? (
            <ChartEmpty message={t('dashboard.chart.noLeaveData')} />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={leaveData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

export default DashboardAnalyticsCharts;
