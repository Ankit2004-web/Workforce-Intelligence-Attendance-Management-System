import { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { PageHeader, FilterPanel, ChartCard } from '../../components';
import KPISection from '../../components/KPISection';
import ExportActions from '../../components/ExportActions';
import { downloadCsv } from '../../utils/exportUtils';
import ExportModal from '../../components/ExportModal';
import { fetchEmployees } from '../../services/employeeService';
import { fetchAllLeaveRequests, fetchPendingLeaveRequests } from '../../services/leaveService';
import { getErrorMessage, toDateOnlyString } from '../../services/apiUtils';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useTranslation } from '../../context/LanguageContext';
import { CHART_COLORS } from '../../services/mockReportData';
import ReportsNav from './ReportsNav';
import './reports-shared.css';
import './WorkforceAnalyticsPage.css';

const ALL_DEPARTMENTS = 'All Departments';

const DEPT_KEYS = {
  Technology: 'enum.dept.technology',
  IT: 'enum.dept.it',
  Graphics: 'enum.dept.graphics',
  Engineering: 'enum.dept.engineering',
  Sales: 'enum.dept.sales',
  Marketing: 'enum.dept.marketing',
  Operations: 'enum.dept.operations',
  HR: 'enum.dept.hr',
  Finance: 'enum.dept.finance',
  'Human Resources': 'enum.dept.humanResources',
  Unassigned: 'enum.dept.unassigned',
};

const LEAVE_TYPE_KEYS = {
  'Annual Leave': 'enum.leaveType.annual',
  'Sick Leave': 'enum.leaveType.sick',
  'Personal Leave': 'enum.leaveType.personal',
  'Maternity Leave': 'enum.leaveType.maternity',
  'Unpaid Leave': 'enum.leaveType.unpaid',
  'Casual Leave': 'enum.leaveType.casual',
  'Earned Leave': 'enum.leaveType.earned',
};

const TYPE_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.success,
  CHART_COLORS.accent,
  CHART_COLORS.warning,
  CHART_COLORS.danger,
  CHART_COLORS.slate,
];

function defaultMonthStart() {
  const date = new Date();
  return toDateOnlyString(new Date(date.getFullYear(), date.getMonth(), 1));
}

function buildWorkforceDistribution(employees) {
  const counts = {};
  employees.forEach((employee) => {
    const dept = employee.department || 'Unassigned';
    counts[dept] = (counts[dept] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value], index) => ({
    name,
    value,
    color: TYPE_COLORS[index % TYPE_COLORS.length],
  }));
}

function buildLeaveUtilizationByDept(employees, leaves) {
  const headcount = {};
  employees.forEach((employee) => {
    const dept = employee.department || 'Unassigned';
    headcount[dept] = (headcount[dept] || 0) + 1;
  });
  const leaveDays = {};
  leaves.forEach((leave) => {
    const employee = employees.find((e) => e.publicId === leave.employeePublicId);
    const dept = employee?.department || 'Unassigned';
    leaveDays[dept] = (leaveDays[dept] || 0) + Number(leave.days || 0);
  });
  return Object.entries(leaveDays)
    .map(([department, utilization]) => ({
      department,
      utilization,
      employees: headcount[department] ?? 0,
    }))
    .sort((a, b) => b.utilization - a.utilization)
    .slice(0, 5);
}

function buildDeptPerformance(employees, leaves) {
  const distribution = buildWorkforceDistribution(employees);
  const leaveByDept = {};
  leaves.forEach((leave) => {
    const employee = employees.find((e) => e.publicId === leave.employeePublicId);
    const dept = employee?.department || 'Unassigned';
    leaveByDept[dept] = (leaveByDept[dept] || 0) + Number(leave.days || 0);
  });
  return distribution.map((item) => ({
    department: item.name,
    score: Math.min(100, 70 + item.value * 2),
    attendance: Math.min(100, 85 + item.value),
    productivity: Math.max(70, 95 - (leaveByDept[item.name] || 0)),
  }));
}

function WorkforceAnalyticsPage() {
  const { t } = useTranslation();
  const chartTheme = useChartTheme();
  const axisTick = { fontSize: 12, fill: chartTheme.axisColor };
  const [dateFrom, setDateFrom] = useState(defaultMonthStart);
  const [dateTo, setDateTo] = useState(() => toDateOnlyString());
  const [department, setDepartment] = useState(ALL_DEPARTMENTS);
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState('');
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      try {
        const [employeeResult, leaveRecords, pending] = await Promise.all([
          fetchEmployees(1, 200),
          fetchAllLeaveRequests(),
          fetchPendingLeaveRequests().catch(() => []),
        ]);
        if (cancelled) return;
        setEmployees(employeeResult.items);
        setLeaves(leaveRecords);
        setPendingLeaves(pending);
        setError('');
      } catch (err) {
        if (!cancelled) {
          setEmployees([]);
          setLeaves([]);
          setError(getErrorMessage(err, t('reports.loadAnalyticsError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const departments = useMemo(() => {
    const unique = [...new Set(employees.map((e) => e.department).filter(Boolean))];
    return [ALL_DEPARTMENTS, ...unique];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    if (department === ALL_DEPARTMENTS) return employees;
    return employees.filter((e) => e.department === department);
  }, [employees, department]);

  const workforceDistribution = useMemo(
    () => buildWorkforceDistribution(filteredEmployees),
    [filteredEmployees],
  );
  const deptPerformance = useMemo(
    () => buildDeptPerformance(filteredEmployees, leaves),
    [filteredEmployees, leaves],
  );
  const leaveUtilization = useMemo(
    () => buildLeaveUtilizationByDept(filteredEmployees, leaves),
    [filteredEmployees, leaves],
  );

  const activeCount = filteredEmployees.filter((e) => e.status === 'Active').length;
  const approvedLeaves = leaves.filter((l) => l.status === 'Approved').length;
  const totalLeaveDays = leaves.reduce((sum, l) => sum + Number(l.days || 0), 0);

  const kpis = useMemo(
    () => [
      {
        label: t('reports.kpi.workforceSize'),
        value: String(filteredEmployees.length),
        change: t('reports.kpi.activeEmployees', { count: activeCount }),
        changeType: 'neutral',
        variant: 'primary',
        subtitle: t('reports.kpi.employeesInScope'),
      },
      {
        label: t('reports.kpi.pendingLeave'),
        value: String(pendingLeaves.length),
        change: t('reports.kpi.awaitingApproval'),
        changeType: pendingLeaves.length ? 'negative' : 'positive',
        variant: 'warning',
      },
      {
        label: t('reports.kpi.leaveUtilization'),
        value: t('reports.widget.days', { count: totalLeaveDays }),
        change: t('reports.kpi.approvedRequests', { count: approvedLeaves }),
        changeType: 'neutral',
        variant: 'accent',
      },
      {
        label: t('reports.kpi.departments'),
        value: String(workforceDistribution.length),
        change: t('reports.kpi.uniqueDepartments'),
        changeType: 'neutral',
        variant: 'success',
      },
    ],
    [t, filteredEmployees.length, activeCount, pendingLeaves.length, totalLeaveDays, approvedLeaves, workforceDistribution.length],
  );

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setToast(t('reports.analyticsRefreshed'));
      setTimeout(() => setToast(''), 3000);
    }, 600);
  };

  const handleExport = ({ format, fileName }) => {
    if (format === 'pdf') {
      setToast(t('reports.exportPdfUnavailable'));
      setTimeout(() => setToast(''), 3000);
      return;
    }

    const headers = [
      t('filter.department'),
      t('reports.chart.score'),
      t('reports.chart.headcountIndex'),
      t('reports.chart.leaveLoadIndex'),
    ];
    const rows = deptPerformance.map((row) => [
      t(DEPT_KEYS[row.department] ?? row.department, row.department),
      row.score,
      row.attendance,
      row.productivity,
    ]);
    downloadCsv(fileName || 'workforce-analytics', headers, rows);
    setToast(t('reports.exportDownloaded', { fileName: `${fileName}.csv` }));
    setTimeout(() => setToast(''), 3000);
  };

  const deptLabel = (dept) => t(DEPT_KEYS[dept] ?? dept, dept);

  if (loading) {
    return (
      <div className="reports-page workforce-analytics-page">
        <PageHeader title={t('reports.analyticsTitle')} subtitle={t('reports.analyticsLoading')} />
        <ReportsNav />
        <p className="reports-loading">{t('reports.loadingAnalytics')}</p>
      </div>
    );
  }

  return (
    <div className="reports-page workforce-analytics-page">
      <PageHeader
        title={t('reports.analyticsTitle')}
        subtitle={t('reports.analyticsSubtitle')}
      />

      <ReportsNav />

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          {error}
        </div>
      )}

      {toast && <div className="reports-toast" role="status">{toast}</div>}

      <FilterPanel
        onReset={() => {
          setDateFrom(defaultMonthStart());
          setDateTo(toDateOnlyString());
          setDepartment(ALL_DEPARTMENTS);
        }}
      >
        <div className="reports-filters">
          <div className="reports-filter-field">
            <label htmlFor="wf-dept" className="reports-filter-label">{t('filter.department')}</label>
            <select
              id="wf-dept"
              className="reports-filter-select"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === ALL_DEPARTMENTS ? t('filter.allDepartments') : deptLabel(d)}
                </option>
              ))}
            </select>
          </div>
          <div className="reports-filter-field">
            <label htmlFor="wf-from" className="reports-filter-label">{t('filter.dateFrom')}</label>
            <input
              id="wf-from"
              type="date"
              className="reports-filter-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="reports-filter-field">
            <label htmlFor="wf-to" className="reports-filter-label">{t('filter.dateTo')}</label>
            <input
              id="wf-to"
              type="date"
              className="reports-filter-input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
      </FilterPanel>

      <ExportActions
        onGenerate={handleGenerate}
        onExportExcel={() => setExportOpen(true)}
        onExportCsv={() => setExportOpen(true)}
        generating={generating}
      />

      <KPISection
        title={t('reports.executiveKpis')}
        subtitle={t('reports.executiveKpisSubtitle')}
        kpis={kpis}
      />

      <div className="reports-charts reports-charts--4">
        <ChartCard title={t('reports.chart.deptPerformance')} subtitle={t('reports.chart.deptPerformanceSubtitle')}>
          <div className="reports-chart">
            {deptPerformance.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={deptPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                  <XAxis
                    dataKey="department"
                    tick={{ fontSize: 11, fill: chartTheme.axisColor }}
                    tickFormatter={deptLabel}
                  />
                  <YAxis domain={[0, 100]} tick={axisTick} />
                  <Tooltip contentStyle={chartTheme.tooltipStyle} />
                  <Legend />
                  <Bar dataKey="score" name={t('reports.chart.score')} fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="attendance" name={t('reports.chart.headcountIndex')} fill={CHART_COLORS.success} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="productivity" name={t('reports.chart.leaveLoadIndex')} fill={CHART_COLORS.accent} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="reports-empty-chart">{t('reports.empty.noDeptData')}</p>
            )}
          </div>
        </ChartCard>

        <ChartCard title={t('reports.chart.workforceDist')} subtitle={t('reports.chart.workforceDistSubtitle')}>
          <div className="reports-chart">
            {workforceDistribution.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={workforceDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, value }) => `${deptLabel(name)}: ${value}`}
                  >
                    {workforceDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="reports-empty-chart">{t('reports.empty.noEmployees')}</p>
            )}
          </div>
        </ChartCard>
      </div>

      <div className="reports-widgets">
        <div className="reports-widget">
          <h3 className="reports-widget__title">{t('reports.widget.highestLeave')}</h3>
          <ul className="reports-widget__list">
            {leaveUtilization.length ? (
              leaveUtilization.map((item) => (
                <li key={item.department} className="reports-widget__item">
                  <div>
                    <span className="reports-widget__item-name">{deptLabel(item.department)}</span>
                    <div className="reports-widget__item-meta">
                      {t('reports.widget.employees', { count: item.employees })}
                    </div>
                  </div>
                  <span className="reports-widget__item-value">
                    {t('reports.widget.days', { count: item.utilization })}
                  </span>
                </li>
              ))
            ) : (
              <li className="reports-widget__item">
                <span className="reports-widget__item-name">{t('reports.widget.noLeaveRecords')}</span>
              </li>
            )}
          </ul>
        </div>

        <div className="reports-widget">
          <h3 className="reports-widget__title">{t('reports.widget.pendingApprovals')}</h3>
          <ul className="reports-widget__list">
            {pendingLeaves.length ? (
              pendingLeaves.slice(0, 5).map((item) => (
                <li key={item.publicId} className="reports-widget__item">
                  <div>
                    <span className="reports-widget__item-name">{item.employeeName}</span>
                    <div className="reports-widget__item-meta">
                      {t(LEAVE_TYPE_KEYS[item.leaveType] ?? item.leaveType, item.leaveType)} · {t('reports.widget.days', { count: item.days })}
                    </div>
                  </div>
                  <span className="reports-widget__risk reports-widget__risk--medium">
                    {t('enum.leave.pending')}
                  </span>
                </li>
              ))
            ) : (
              <li className="reports-widget__item">
                <span className="reports-widget__item-name">{t('reports.widget.noPendingLeave')}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        reportType={t('reports.analyticsTitle')}
        defaultDateFrom={dateFrom}
        defaultDateTo={dateTo}
      />
    </div>
  );
}

export default WorkforceAnalyticsPage;
