import { useState, useMemo, useEffect } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { PageHeader, FilterPanel, ChartCard } from '../../components';
import KPISection from '../../components/KPISection';
import ReportTable from '../../components/ReportTable';
import ExportActions from '../../components/ExportActions';
import { downloadReportTable } from '../../utils/exportUtils';
import ExportModal from '../../components/ExportModal';
import { fetchAllLeaveRequests } from '../../services/leaveService';
import { fetchEmployees } from '../../services/employeeService';
import { fetchReportDefinitions } from '../../services/reportService';
import { getErrorMessage, toDateOnlyString } from '../../services/apiUtils';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useTranslation } from '../../context/LanguageContext';
import { CHART_COLORS } from '../../services/mockReportData';
import ReportsNav from './ReportsNav';
import './reports-shared.css';
import './LeaveReportPage.css';

const ALL_TYPES = 'All Types';
const ALL_DEPARTMENTS = 'All Departments';

const LEAVE_STATUS_KEYS = {
  Pending: 'enum.leave.pending',
  Approved: 'enum.leave.approved',
  Rejected: 'enum.leave.rejected',
  Cancelled: 'enum.leave.cancelled',
  Escalated: 'enum.leave.escalated',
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

const TYPE_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.danger,
  CHART_COLORS.accent,
  CHART_COLORS.success,
  CHART_COLORS.slate,
];

function defaultMonthStart() {
  const date = new Date();
  return toDateOnlyString(new Date(date.getFullYear(), date.getMonth(), 1));
}

function inDateRange(record, from, to) {
  if (!from && !to) return true;
  const start = record.fromDate;
  const end = record.toDate;
  if (from && end < from) return false;
  if (to && start > to) return false;
  return true;
}

function buildMonthlyTrend(records) {
  const grouped = new Map();
  records.forEach((record) => {
    const month = record.fromDate?.slice(0, 7);
    if (!month) return;
    if (!grouped.has(month)) {
      grouped.set(month, { month, requests: 0, approved: 0, rejected: 0 });
    }
    const bucket = grouped.get(month);
    bucket.requests += 1;
    if (record.status === 'Approved') bucket.approved += 1;
    if (record.status === 'Rejected') bucket.rejected += 1;
  });
  return [...grouped.values()].sort((a, b) => a.month.localeCompare(b.month));
}

function buildTypeDistribution(records) {
  const counts = {};
  records.forEach((record) => {
    const key = record.leaveType || 'Other';
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value], index) => ({
    name,
    value,
    color: TYPE_COLORS[index % TYPE_COLORS.length],
  }));
}

function buildDepartmentComparison(records, employeeDepartments, notAvailable) {
  const counts = {};
  records.forEach((record) => {
    const dept = employeeDepartments.get(record.employeePublicId) ?? notAvailable;
    counts[dept] = (counts[dept] || 0) + Number(record.days || 0);
  });
  return Object.entries(counts)
    .map(([department, days]) => ({ department, days }))
    .sort((a, b) => b.days - a.days);
}

function LeaveReportPage() {
  const { t } = useTranslation();
  const chartTheme = useChartTheme();
  const axisTick = { fontSize: 12, fill: chartTheme.axisColor };
  const [dateFrom, setDateFrom] = useState(defaultMonthStart);
  const [dateTo, setDateTo] = useState(() => toDateOnlyString());
  const [leaveType, setLeaveType] = useState(ALL_TYPES);
  const [department, setDepartment] = useState(ALL_DEPARTMENTS);
  const [records, setRecords] = useState([]);
  const [employeeDepartments, setEmployeeDepartments] = useState(new Map());
  const [leaveTypes, setLeaveTypes] = useState([ALL_TYPES]);
  const [departments, setDepartments] = useState([ALL_DEPARTMENTS]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState('');
  const [exportOpen, setExportOpen] = useState(false);

  const tableColumns = useMemo(
    () => [
      { key: 'employee', label: t('filter.employee') },
      { key: 'leaveType', label: t('filter.leaveType') },
      { key: 'days', label: t('table.days') },
      {
        key: 'status',
        label: t('filter.status'),
        render: (row) => (
          <span className={`report-table__badge report-table__badge--${row.status.toLowerCase()}`}>
            {t(LEAVE_STATUS_KEYS[row.status] ?? row.status, row.status)}
          </span>
        ),
      },
      { key: 'department', label: t('filter.department') },
    ],
    [t],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadReportData() {
      setLoading(true);
      try {
        const [leaves, employees, definitions] = await Promise.all([
          fetchAllLeaveRequests(),
          fetchEmployees(1, 200),
          fetchReportDefinitions(),
        ]);
        if (cancelled) return;

        const deptMap = new Map(
          employees.items.map((employee) => [employee.publicId, employee.department]),
        );
        const uniqueTypes = [...new Set(leaves.map((r) => r.leaveType).filter(Boolean))];
        const uniqueDepts = [...new Set(employees.items.map((e) => e.department).filter(Boolean))];

        setRecords(leaves);
        setEmployeeDepartments(deptMap);
        setLeaveTypes([ALL_TYPES, ...uniqueTypes]);
        setDepartments([ALL_DEPARTMENTS, ...uniqueDepts]);
        setError('');
        void definitions;
      } catch (err) {
        if (!cancelled) {
          setRecords([]);
          setError(getErrorMessage(err, t('reports.loadLeaveError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadReportData();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (!inDateRange(record, dateFrom, dateTo)) return false;
      if (leaveType !== ALL_TYPES && record.leaveType !== leaveType) return false;
      if (department !== ALL_DEPARTMENTS) {
        const dept = employeeDepartments.get(record.employeePublicId);
        if (dept !== department) return false;
      }
      return true;
    });
  }, [records, dateFrom, dateTo, leaveType, department, employeeDepartments]);

  const tableData = useMemo(
    () =>
      filteredRecords.map((record) => ({
        employee: record.employeeName,
        leaveType: t(LEAVE_TYPE_KEYS[record.leaveType] ?? record.leaveType, record.leaveType),
        days: record.days,
        status: record.status,
        department: t(
          DEPT_KEYS[employeeDepartments.get(record.employeePublicId)] ?? employeeDepartments.get(record.employeePublicId),
          employeeDepartments.get(record.employeePublicId) ?? t('common.notAvailable'),
        ),
      })),
    [filteredRecords, employeeDepartments, t],
  );

  const approvedCount = filteredRecords.filter((r) => r.status === 'Approved').length;
  const rejectedCount = filteredRecords.filter((r) => r.status === 'Rejected').length;
  const totalDays = filteredRecords.reduce((sum, r) => sum + Number(r.days || 0), 0);
  const utilizationPct = filteredRecords.length
    ? `${Math.round((approvedCount / filteredRecords.length) * 1000) / 10}%`
    : t('common.notAvailable');

  const kpis = useMemo(
    () => [
      {
        label: t('reports.kpi.totalRequests'),
        value: String(filteredRecords.length),
        change: t('reports.kpi.totalInWfims', { count: records.length }),
        changeType: 'neutral',
        variant: 'primary',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
          </svg>
        ),
      },
      {
        label: t('reports.kpi.approvedLeaves'),
        value: String(approvedCount),
        change: t('reports.kpi.daysApproved', { count: totalDays }),
        changeType: 'positive',
        variant: 'success',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ),
      },
      {
        label: t('reports.kpi.rejectedLeaves'),
        value: String(rejectedCount),
        change: t('reports.kpi.rejectedInRange'),
        changeType: rejectedCount ? 'negative' : 'positive',
        variant: 'danger',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ),
      },
      {
        label: t('reports.kpi.approvalRate'),
        value: utilizationPct,
        change: t('reports.kpi.approvedOverTotal'),
        changeType: 'neutral',
        variant: 'accent',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
            <path d="M22 12A10 10 0 0 0 12 2v10z" />
          </svg>
        ),
      },
    ],
    [t, filteredRecords.length, records.length, approvedCount, totalDays, rejectedCount, utilizationPct],
  );

  const monthlyTrend = useMemo(() => buildMonthlyTrend(filteredRecords), [filteredRecords]);
  const typeDistribution = useMemo(() => buildTypeDistribution(filteredRecords), [filteredRecords]);
  const departmentComparison = useMemo(
    () => buildDepartmentComparison(filteredRecords, employeeDepartments, t('common.notAvailable')),
    [filteredRecords, employeeDepartments, t],
  );

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setToast(t('reports.leaveGenerated'));
      setTimeout(() => setToast(''), 3000);
    }, 600);
  };

  const handleExport = ({ format, fileName }) => {
    if (format === 'pdf') {
      setToast(t('reports.exportPdfUnavailable'));
      setTimeout(() => setToast(''), 3000);
      return;
    }

    downloadReportTable(
      fileName || 'leave-report',
      tableColumns.map((column) => ({ key: column.key, label: column.label })),
      tableData,
    );
    setToast(t('reports.exportDownloaded', { fileName: `${fileName}.csv` }));
    setTimeout(() => setToast(''), 3000);
  };

  if (loading) {
    return (
      <div className="reports-page leave-report-page">
        <PageHeader title={t('reports.leaveTitle')} subtitle={t('reports.leaveLoading')} />
        <ReportsNav />
        <p className="reports-loading">{t('reports.loadingData')}</p>
      </div>
    );
  }

  return (
    <div className="reports-page leave-report-page">
      <PageHeader
        title={t('reports.leaveTitle')}
        subtitle={t('reports.leaveSubtitle')}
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
          setLeaveType(ALL_TYPES);
          setDepartment(ALL_DEPARTMENTS);
        }}
      >
        <div className="reports-filters">
          <div className="reports-filter-field">
            <label htmlFor="leave-type" className="reports-filter-label">{t('filter.leaveType')}</label>
            <select
              id="leave-type"
              className="reports-filter-select"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              {leaveTypes.map((type) => (
                <option key={type} value={type}>
                  {type === ALL_TYPES
                    ? t('filter.allTypes')
                    : t(LEAVE_TYPE_KEYS[type] ?? type, type)}
                </option>
              ))}
            </select>
          </div>
          <div className="reports-filter-field">
            <label htmlFor="leave-dept" className="reports-filter-label">{t('filter.department')}</label>
            <select
              id="leave-dept"
              className="reports-filter-select"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === ALL_DEPARTMENTS
                    ? t('filter.allDepartments')
                    : t(DEPT_KEYS[d] ?? d, d)}
                </option>
              ))}
            </select>
          </div>
          <div className="reports-filter-field">
            <label htmlFor="leave-from" className="reports-filter-label">{t('filter.dateFrom')}</label>
            <input
              id="leave-from"
              type="date"
              className="reports-filter-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="reports-filter-field">
            <label htmlFor="leave-to" className="reports-filter-label">{t('filter.dateTo')}</label>
            <input
              id="leave-to"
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

      <KPISection kpis={kpis} />

      <div className="reports-charts reports-charts--3">
        <ChartCard title={t('reports.chart.monthlyLeave')} subtitle={t('reports.chart.monthlyLeaveSubtitle')}>
          <div className="reports-chart">
            {monthlyTrend.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                  <XAxis dataKey="month" tick={axisTick} />
                  <YAxis tick={axisTick} />
                  <Tooltip contentStyle={chartTheme.tooltipStyle} />
                  <Legend />
                  <Line type="monotone" dataKey="requests" name={t('reports.legend.requests')} stroke={CHART_COLORS.primary} strokeWidth={2} />
                  <Line type="monotone" dataKey="approved" name={t('reports.legend.approved')} stroke={CHART_COLORS.success} strokeWidth={2} />
                  <Line type="monotone" dataKey="rejected" name={t('reports.legend.rejected')} stroke={CHART_COLORS.danger} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="reports-empty-chart">{t('reports.empty.noLeaveData')}</p>
            )}
          </div>
        </ChartCard>

        <ChartCard title={t('reports.chart.leaveTypeDist')} subtitle={t('reports.chart.leaveTypeDistSubtitle')}>
          <div className="reports-chart">
            {typeDistribution.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={typeDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, value }) =>
                      `${t(LEAVE_TYPE_KEYS[name] ?? name, name)}: ${value}`
                    }
                  >
                    {typeDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="reports-empty-chart">{t('reports.empty.noLeaveTypes')}</p>
            )}
          </div>
        </ChartCard>
      </div>

      <div className="reports-charts reports-charts--2">
        <ChartCard title={t('reports.chart.deptLeave')} subtitle={t('reports.chart.deptLeaveSubtitle')}>
          <div className="reports-chart">
            {departmentComparison.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={departmentComparison} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                  <XAxis type="number" tick={axisTick} />
                  <YAxis
                    dataKey="department"
                    type="category"
                    width={100}
                    tick={{ fontSize: 11, fill: chartTheme.axisColor }}
                    tickFormatter={(value) => t(DEPT_KEYS[value] ?? value, value)}
                  />
                  <Tooltip contentStyle={chartTheme.tooltipStyle} />
                  <Bar dataKey="days" fill={CHART_COLORS.accent} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="reports-empty-chart">{t('reports.empty.noDeptLeave')}</p>
            )}
          </div>
        </ChartCard>
      </div>

      <section className="reports-table-section">
        <h3 className="reports-table-section__title">{t('reports.table.leaveDetails')}</h3>
        <ReportTable columns={tableColumns} data={tableData} />
      </section>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        reportType={t('reports.leaveTitle')}
        defaultDateFrom={dateFrom}
        defaultDateTo={dateTo}
      />
    </div>
  );
}

export default LeaveReportPage;
