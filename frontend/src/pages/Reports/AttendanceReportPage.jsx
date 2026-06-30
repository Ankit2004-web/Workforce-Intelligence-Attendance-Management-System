import { useState, useMemo, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { PageHeader, FilterPanel, ChartCard } from '../../components';
import KPISection from '../../components/KPISection';
import ReportTable from '../../components/ReportTable';
import ExportActions from '../../components/ExportActions';
import ExportModal from '../../components/ExportModal';
import { fetchAttendanceHistory, fetchAllAttendanceHistory } from '../../services/attendanceService';
import { fetchEmployees } from '../../services/employeeService';
import { getErrorMessage, toDateOnlyString } from '../../services/apiUtils';
import { useEmployeeLink } from '../../hooks/useCurrentEmployee';
import EmployeeLinkNotice from '../../components/EmployeeLinkNotice';
import { downloadReportTable } from '../../utils/exportUtils';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useChartTheme } from '../../hooks/useChartTheme';
import { useTranslation } from '../../context/LanguageContext';
import {
  ATTENDANCE_STATUSES,
  CHART_COLORS,
} from '../../services/mockReportData';
import ReportsNav from './ReportsNav';
import './reports-shared.css';
import './AttendanceReportPage.css';

const ALL_STATUSES = 'All Statuses';

const ATTENDANCE_STATUS_KEYS = {
  Present: 'enum.attendance.present',
  Late: 'enum.attendance.late',
  Absent: 'enum.attendance.absent',
  'Half Day': 'enum.attendance.halfDay',
  'On Leave': 'enum.attendance.onLeave',
};

const KPI_ICONS = {
  rate: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  ),
  present: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <polyline points="17 11 19 13 23 9" />
    </svg>
  ),
  late: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  absent: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="18" y1="8" x2="23" y2="13" />
      <line x1="23" y1="8" x2="18" y2="13" />
    </svg>
  ),
};

const DISTRIBUTION_COLORS = {
  Present: CHART_COLORS.success,
  Late: CHART_COLORS.warning,
  Absent: CHART_COLORS.danger,
  'Half Day': CHART_COLORS.accent,
};

function defaultMonthStart() {
  const date = new Date();
  return toDateOnlyString(new Date(date.getFullYear(), date.getMonth(), 1));
}

function formatChartDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getWeekLabel(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  return `Wk ${start.getMonth() + 1}/${start.getDate()}`;
}

function buildDailyTrend(records) {
  const grouped = new Map();
  records.forEach((record) => {
    const key = record.date;
    if (!grouped.has(key)) {
      grouped.set(key, { date: formatChartDate(key), present: 0, late: 0, absent: 0 });
    }
    const bucket = grouped.get(key);
    if (record.status === 'Present' || record.status === 'Half Day') bucket.present += 1;
    else if (record.status === 'Late') bucket.late += 1;
    else if (record.status === 'Absent') bucket.absent += 1;
  });
  return [...grouped.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function buildWeeklyTrend(records) {
  const grouped = new Map();
  records.forEach((record) => {
    const week = getWeekLabel(record.date);
    if (!grouped.has(week)) {
      grouped.set(week, { week, total: 0, present: 0 });
    }
    const bucket = grouped.get(week);
    bucket.total += 1;
    if (record.status === 'Present' || record.status === 'Late' || record.status === 'Half Day') {
      bucket.present += 1;
    }
  });
  return [...grouped.values()].map((item) => ({
    week: item.week,
    rate: item.total ? Math.round((item.present / item.total) * 1000) / 10 : 0,
  }));
}

function buildDistribution(records) {
  const counts = {};
  records.forEach((record) => {
    counts[record.status] = (counts[record.status] || 0) + 1;
  });
  const total = records.length || 1;
  return Object.entries(counts).map(([name, count]) => ({
    name,
    value: Math.round((count / total) * 1000) / 10,
    color: DISTRIBUTION_COLORS[name] ?? CHART_COLORS.slate,
  }));
}

function buildSummaryTable(records, notAvailable) {
  if (!records.length) return [];

  const grouped = new Map();
  records.forEach((record) => {
    const key = record.employeeName ?? record.employeePublicId ?? notAvailable;
    if (!grouped.has(key)) {
      grouped.set(key, {
        employee: key,
        department: record.department ?? notAvailable,
        items: [],
      });
    }
    grouped.get(key).items.push(record);
  });

  return [...grouped.values()].map(({ employee, department, items }) => {
    const presentDays = items.filter(
      (record) => record.status === 'Present' || record.status === 'Half Day',
    ).length;
    const absentDays = items.filter((record) => record.status === 'Absent').length;
    const lateCount = items.filter((record) => record.status === 'Late').length;
    const attendancePct = items.length
      ? Math.round((presentDays / items.length) * 1000) / 10
      : 0;

    return {
      employee,
      department,
      presentDays,
      absentDays,
      lateCount,
      attendancePct,
    };
  }).sort((a, b) => a.employee.localeCompare(b.employee));
}

function AttendanceReportPage() {
  const { t } = useTranslation();
  const { isEmployee } = useRoleAccess();
  const { hasEmployeeLink, employeePublicId } = useEmployeeLink();
  const chartTheme = useChartTheme();
  const axisTick = { fontSize: 12, fill: chartTheme.axisColor };
  const [dateFrom, setDateFrom] = useState(defaultMonthStart);
  const [dateTo, setDateTo] = useState(() => toDateOnlyString());
  const [status, setStatus] = useState(ALL_STATUSES);
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [, setExportFormat] = useState('excel');

  const tableColumns = useMemo(
    () => [
      { key: 'employee', label: t('filter.employee') },
      { key: 'department', label: t('filter.department') },
      { key: 'presentDays', label: t('table.presentDays') },
      { key: 'absentDays', label: t('table.absentDays') },
      { key: 'lateCount', label: t('table.lateCount') },
      {
        key: 'attendancePct',
        label: t('table.attendancePct'),
        render: (row) => {
          const cls = row.attendancePct >= 95 ? 'high' : row.attendancePct >= 85 ? 'mid' : 'low';
          return (
            <span className={`report-table__pct report-table__pct--${cls}`}>
              {row.attendancePct}%
            </span>
          );
        },
      },
    ],
    [t],
  );

  useEffect(() => {
    if (isEmployee) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const result = await fetchEmployees(1, 100);
        if (!cancelled) setEmployees(result.items ?? []);
      } catch {
        if (!cancelled) setEmployees([]);
      }
    })();

    return () => { cancelled = true; };
  }, [isEmployee]);

  useEffect(() => {
    let cancelled = false;

    async function loadReportData() {
      setLoading(true);
      try {
        const from = dateFrom || defaultMonthStart();
        const to = dateTo || toDateOnlyString();
        let history;

        if (isEmployee) {
          if (!employeePublicId) {
            if (!cancelled) {
              setRecords([]);
              setError('');
            }
            return;
          }
          history = await fetchAttendanceHistory(employeePublicId, from, to);
        } else {
          history = await fetchAllAttendanceHistory(from, to, employeeFilter || null);
        }

        if (!cancelled) {
          setRecords(history);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setRecords([]);
          setError(getErrorMessage(err, t('reports.loadAttendanceError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadReportData();
    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo, employeeFilter, isEmployee, employeePublicId, t]);

  const filteredRecords = useMemo(() => {
    if (status === ALL_STATUSES) return records;
    return records.filter((record) => record.status === status);
  }, [records, status]);

  const dailyTrend = useMemo(() => buildDailyTrend(filteredRecords), [filteredRecords]);
  const weeklyTrend = useMemo(() => buildWeeklyTrend(filteredRecords), [filteredRecords]);
  const distribution = useMemo(() => buildDistribution(filteredRecords), [filteredRecords]);
  const tableData = useMemo(
    () => buildSummaryTable(filteredRecords, t('common.notAvailable')),
    [filteredRecords, t],
  );

  const presentCount = filteredRecords.filter(
    (record) => record.status === 'Present' || record.status === 'Half Day',
  ).length;
  const lateCount = filteredRecords.filter((record) => record.status === 'Late').length;
  const absentCount = filteredRecords.filter((record) => record.status === 'Absent').length;
  const attendanceRate = filteredRecords.length
    ? `${Math.round((presentCount / filteredRecords.length) * 1000) / 10}%`
    : t('common.notAvailable');

  const kpis = useMemo(
    () => [
      {
        label: t('reports.kpi.attendanceRate'),
        value: attendanceRate,
        change: t('reports.kpi.daysInRange', { count: filteredRecords.length }),
        changeType: 'neutral',
        variant: 'primary',
        icon: KPI_ICONS.rate,
      },
      {
        label: t('reports.kpi.presentDays'),
        value: String(presentCount),
        change: t('reports.kpi.presentOrHalf'),
        changeType: 'positive',
        variant: 'success',
        icon: KPI_ICONS.present,
      },
      {
        label: t('reports.kpi.lateArrivals'),
        value: String(lateCount),
        change: t('reports.kpi.lateRecords'),
        changeType: 'neutral',
        variant: 'warning',
        icon: KPI_ICONS.late,
      },
      {
        label: t('reports.kpi.absentDays'),
        value: String(absentCount),
        change: t('reports.kpi.absentRecords'),
        changeType: absentCount ? 'negative' : 'positive',
        variant: 'danger',
        icon: KPI_ICONS.absent,
      },
    ],
    [t, attendanceRate, filteredRecords.length, presentCount, lateCount, absentCount],
  );

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setToast(t('reports.generated'));
      setTimeout(() => setToast(''), 3000);
    }, 600);
  };

  const openExport = (format) => {
    setExportFormat(format);
    setExportOpen(true);
  };

  const handleExport = ({ format, fileName }) => {
    if (format === 'pdf') {
      setToast(t('reports.exportPdfUnavailable'));
      setTimeout(() => setToast(''), 3000);
      return;
    }

    const exportColumns = [
      { key: 'employee', label: t('filter.employee') },
      { key: 'department', label: t('filter.department') },
      { key: 'presentDays', label: t('reports.kpi.presentDays') },
      { key: 'absentDays', label: t('reports.kpi.absentDays') },
      { key: 'lateCount', label: t('reports.kpi.lateArrivals') },
      { key: 'attendancePct', label: t('table.attendancePct') },
    ];
    downloadReportTable(fileName || 'attendance-report', exportColumns, tableData);
    setToast(t('reports.exportDownloaded', { fileName: `${fileName}.csv` }));
    setTimeout(() => setToast(''), 3000);
  };

  const resetFilters = () => {
    setDateFrom(defaultMonthStart());
    setDateTo(toDateOnlyString());
    setStatus(ALL_STATUSES);
    setEmployeeFilter('');
  };

  const maxWeeklyRate = Math.max(...weeklyTrend.map((item) => item.rate), 1);

  return (
    <div className="reports-page attendance-report-page">
      <PageHeader
        title={t('reports.attendanceTitle')}
        subtitle={t('reports.attendanceSubtitle')}
      />

      <ReportsNav />

      {isEmployee && !hasEmployeeLink && <EmployeeLinkNotice />}

      {toast && <div className="reports-toast" role="status">{toast}</div>}

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          {error}
        </div>
      )}

      <FilterPanel onReset={resetFilters}>
        <div className="reports-filters">
          <div className="reports-filter-field">
            <label htmlFor="att-from" className="reports-filter-label">{t('filter.dateFrom')}</label>
            <input
              id="att-from"
              type="date"
              className="reports-filter-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="reports-filter-field">
            <label htmlFor="att-to" className="reports-filter-label">{t('filter.dateTo')}</label>
            <input
              id="att-to"
              type="date"
              className="reports-filter-input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <div className="reports-filter-field">
            <label htmlFor="att-status" className="reports-filter-label">{t('filter.status')}</label>
            <select
              id="att-status"
              className="reports-filter-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {ATTENDANCE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item === ALL_STATUSES
                    ? t('filter.allStatuses')
                    : t(ATTENDANCE_STATUS_KEYS[item] ?? item, item)}
                </option>
              ))}
            </select>
          </div>
          {!isEmployee && (
            <div className="reports-filter-field">
              <label htmlFor="att-employee" className="reports-filter-label">{t('filter.employee')}</label>
              <select
                id="att-employee"
                className="reports-filter-select"
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
              >
                <option value="">{t('filter.allEmployees')}</option>
                {employees.map((employee) => (
                  <option key={employee.publicId} value={employee.publicId}>
                    {employee.fullName ?? employee.name ?? employee.employeeCode}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </FilterPanel>

      <ExportActions
        onGenerate={handleGenerate}
        onExportExcel={() => openExport('excel')}
        onExportCsv={() => openExport('csv')}
        generating={generating}
      />

      {loading ? (
        <p>{t('reports.loading')}</p>
      ) : (
        <>
          <KPISection kpis={kpis} />

          <div className="reports-charts reports-charts--3">
            <ChartCard title={t('reports.chart.dailyTrend')} subtitle={t('reports.chart.dailyTrendSubtitle')}>
              <div className="reports-chart">
                {dailyTrend.length === 0 ? (
                  <p>{t('reports.empty.noRecords')}</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                      <XAxis dataKey="date" tick={axisTick} />
                      <YAxis tick={axisTick} />
                      <Tooltip contentStyle={chartTheme.tooltipStyle} />
                      <Legend />
                      <Line type="monotone" dataKey="present" stroke={CHART_COLORS.success} strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="late" stroke={CHART_COLORS.warning} strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="absent" stroke={CHART_COLORS.danger} strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </ChartCard>

            <ChartCard title={t('reports.chart.distribution')} subtitle={t('reports.chart.distributionSubtitle')}>
              <div className="reports-chart">
                {distribution.length === 0 ? (
                  <p>{t('reports.empty.noDistribution')}</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) =>
                          `${t(ATTENDANCE_STATUS_KEYS[name] ?? name, name)} ${value}%`
                        }
                      >
                        {distribution.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={chartTheme.tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </ChartCard>
          </div>

          <div className="reports-charts reports-charts--2">
            <ChartCard title={t('reports.chart.weeklyRate')} subtitle={t('reports.chart.weeklyRateSubtitle')}>
              <div className="reports-chart">
                {weeklyTrend.length === 0 ? (
                  <p>{t('reports.empty.noWeekly')}</p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={weeklyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                      <XAxis dataKey="week" tick={axisTick} />
                      <YAxis domain={[0, Math.max(100, maxWeeklyRate)]} tick={axisTick} />
                      <Tooltip
                        formatter={(value) => [`${value}%`, t('reports.chart.rate')]}
                        contentStyle={chartTheme.tooltipStyle}
                      />
                      <Bar dataKey="rate" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </ChartCard>
          </div>

          <section className="reports-table-section">
            <h3 className="reports-table-section__title">{t('reports.table.attendanceSummary')}</h3>
            <ReportTable columns={tableColumns} data={tableData} />
          </section>
        </>
      )}

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        reportType={t('reports.attendanceTitle')}
        defaultDateFrom={dateFrom}
        defaultDateTo={dateTo}
      />
    </div>
  );
}

export default AttendanceReportPage;
