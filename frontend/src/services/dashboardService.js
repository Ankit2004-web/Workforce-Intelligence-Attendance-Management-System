import { requireEmployeePublicId, useCurrentUserPublicId } from '../hooks/useCurrentEmployee';
import { fetchEmployees } from './employeeService';
import {
  fetchTodayAttendance,
  fetchAttendanceHistory,
  fetchAllAttendanceHistory,
  fetchPendingCorrections,
  checkIn,
  checkOut,
} from './attendanceService';
import {
  fetchLeaveBalance,
  fetchLeaveRequests,
  fetchPendingLeaveRequests,
  fetchAllLeaveRequests,
} from './leaveService';
import { fetchRecentAuditLogs } from './auditService';
import { fetchDepartments } from './lookupService';
import { fetchMyNotifications } from './notificationService';
import { toDateOnlyString } from './apiUtils';

import { ROUTES } from '../routes/routeConfig';

export async function getEmployeeDashboardData() {
  const employeePublicId = requireEmployeePublicId();
  const year = new Date().getFullYear();
  const from = toDateOnlyString(new Date(Date.now() - 30 * 86400000));

  const [today, history, balances, leaves] = await Promise.all([
    fetchTodayAttendance(employeePublicId).catch(() => null),
    fetchAttendanceHistory(employeePublicId, from, toDateOnlyString()),
    fetchLeaveBalance(employeePublicId, year).catch(() => []),
    fetchLeaveRequests(employeePublicId).catch(() => []),
  ]);

  const notifications = [];

  const presentDays = history.filter((h) => h.status === 'Present' || h.status === 'Late').length;
  const attendancePct = history.length
    ? `${Math.round((presentDays / history.length) * 1000) / 10}%`
    : '—';
  const totalAvailable = balances.reduce((sum, b) => sum + Number(b.available || 0), 0);
  const pendingRequests = leaves.filter((l) => l.status === 'Pending').length;

  return {
    kpis: [
      {
        id: 'todayStatus',
        labelKey: 'dashboard.kpi.todayStatus',
        valueKey: today?.status ? undefined : 'dashboard.kpi.notCheckedIn',
        value: today?.status ?? undefined,
        changeKey: today?.checkIn ? 'dashboard.kpi.checkedInAt' : 'dashboard.kpi.noCheckInYet',
        changeParams: today?.checkIn ? { time: today.checkIn } : undefined,
        changeType: today?.checkIn ? 'positive' : 'neutral',
        variant: today?.status === 'Present' ? 'success' : 'warning',
      },
      {
        id: 'monthlyAttendance',
        labelKey: 'dashboard.kpi.monthlyAttendance',
        value: attendancePct,
        changeKey: 'dashboard.kpi.daysInLast30',
        changeParams: { count: history.length },
        changeType: 'neutral',
        variant: 'primary',
      },
      {
        id: 'leaveBalance',
        labelKey: 'dashboard.kpi.leaveBalance',
        valueKey: 'dashboard.kpi.days',
        valueParams: { count: totalAvailable },
        changeKey: balances.length ? undefined : 'dashboard.kpi.noBalanceData',
        change: balances.slice(0, 2).map((b) => `${b.label.split(' ')[0]}: ${b.available}`).join(' · ') || undefined,
        changeType: 'neutral',
        variant: 'accent',
      },
      {
        id: 'pendingRequests',
        labelKey: 'dashboard.kpi.pendingRequests',
        value: String(pendingRequests),
        changeKey: pendingRequests ? 'dashboard.kpi.awaitingApproval' : 'dashboard.kpi.nonePending',
        changeType: 'neutral',
        variant: 'warning',
      },
    ],
    weeklyAttendance: buildWeeklyBars(history),
    timeline: buildTimeline(today),
    notifications: mapDashboardNotifications(notifications),
    leaveBalance: balances.map((b) => ({
      type: b.label,
      used: b.used,
      total: b.total,
      color: b.color,
    })),
    quickActions: [
      { id: 'checkIn', labelKey: 'dashboard.action.checkIn', icon: 'login', variant: 'primary' },
      { id: 'checkOut', labelKey: 'dashboard.action.checkOut', icon: 'logout', variant: 'secondary' },
      { id: 'applyLeave', labelKey: 'dashboard.action.applyLeave', icon: 'calendar', variant: 'accent' },
    ],
  };
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

function buildAdminDashboardData({
  employees,
  departments,
  pendingLeaves,
  pendingCorrections,
  apiHealthy,
  allLeaves = [],
  attendanceHistory = [],
  auditLogs = [],
}) {
  const activeCount = employees.items.filter((e) => e.status === 'Active').length;
  const deptCount = departments?.length
    || new Set(employees.items.map((e) => e.department).filter(Boolean)).size;
  const totalEmployees = employees.totalCount ?? employees.items.length;
  const today = toDateOnlyString();

  return {
    kpis: [
      {
        id: 'totalEmployees',
        labelKey: 'dashboard.kpi.totalEmployees',
        value: String(totalEmployees),
        changeKey: 'dashboard.kpi.fromDatabase',
        changeType: 'neutral',
        variant: 'primary',
      },
      {
        id: 'pendingLeave',
        labelKey: 'dashboard.kpi.pendingLeave',
        value: String(pendingLeaves.length),
        changeKey: 'dashboard.kpi.awaitingApproval',
        changeType: pendingLeaves.length ? 'negative' : 'positive',
        variant: 'warning',
      },
      {
        id: 'activeToday',
        labelKey: 'dashboard.kpi.activeToday',
        value: String(activeCount),
        changeKey: 'dashboard.kpi.activeEmployment',
        changeType: 'neutral',
        variant: 'success',
      },
      {
        id: 'departments',
        labelKey: 'dashboard.kpi.departments',
        value: String(deptCount),
        changeKey: 'dashboard.kpi.uniqueDepartments',
        changeType: 'neutral',
        variant: 'accent',
      },
    ],
    securityTrend: buildSecurityTrend([]),
    systemHealth: buildSystemHealth(apiHealthy, pendingCorrections.length, pendingLeaves.length),
    auditAlerts: buildAuditAlerts(auditLogs, pendingLeaves, pendingCorrections, []),
    charts: {
      attendanceOverview: buildAdminAttendanceOverview(
        attendanceHistory,
        allLeaves,
        today,
        activeCount,
        totalEmployees,
      ),
      departmentDistribution: buildDepartmentChart(employees.items),
      attendanceTrend: buildTeamAttendanceTrend(attendanceHistory),
      leaveAnalytics: buildLeaveAnalyticsBreakdown(allLeaves, pendingLeaves.length),
    },
    pendingApprovals: buildAdminPendingApprovals(pendingLeaves, pendingCorrections),
    quickActions: [
      { id: 'manageUsers', labelKey: 'dashboard.action.manageUsers', icon: 'users', variant: 'primary', to: ROUTES.USERS },
      { id: 'viewReports', labelKey: 'dashboard.action.viewReports', icon: 'chart', variant: 'secondary', to: ROUTES.REPORTS_ATTENDANCE },
      { id: 'approveLeave', labelKey: 'dashboard.action.approveLeave', icon: 'calendar', variant: 'accent', to: ROUTES.LEAVE_APPROVAL },
      { id: 'systemSettings', labelKey: 'dashboard.action.systemSettings', icon: 'settings', variant: 'secondary', to: ROUTES.SETTINGS_SYSTEM },
    ],
  };
}

export async function getAdminDashboardSummary() {
  const context = {
    employees: null,
    departments: [],
    pendingLeaves: [],
    pendingCorrections: [],
    apiHealthy: false,
  };

  [
    context.employees,
    context.departments,
    context.pendingLeaves,
    context.pendingCorrections,
    context.apiHealthy,
  ] = await Promise.all([
    fetchEmployees(1, 100),
    fetchDepartments().catch(() => []),
    fetchPendingLeaveRequests().catch(() => []),
    fetchPendingCorrections().catch(() => []),
    checkApiHealth(),
  ]);

  return {
    context,
    data: buildAdminDashboardData(context),
  };
}

export async function getAdminDashboardCharts(context) {
  const from = toDateOnlyString(new Date(Date.now() - 6 * 86400000));
  const to = toDateOnlyString();
  const [allLeaves, attendanceHistory, auditLogs] = await Promise.all([
    fetchAllLeaveRequests().catch(() => []),
    fetchAllAttendanceHistory(from, to).catch(() => []),
    fetchRecentAuditLogs(10).catch(() => []),
  ]);

  return buildAdminDashboardData({
    ...context,
    allLeaves,
    attendanceHistory,
    auditLogs,
  });
}

export async function getAdminDashboardData() {
  const { context } = await getAdminDashboardSummary();
  return getAdminDashboardCharts(context);
}

function buildManagerReportSummary(history, allLeaves, pendingLeaves) {
  const presentCount = history.filter(
    (record) => record.status === 'Present' || record.status === 'Late' || record.status === 'Half Day',
  ).length;
  const attendanceRate = history.length
    ? Math.round((presentCount / history.length) * 100)
    : 0;
  const approvedLeave = allLeaves.filter((leave) => normalizeLeaveStatus(leave.status) === 'approved').length;

  return {
    attendanceRate,
    recordsAnalyzed: history.length,
    pendingLeave: pendingLeaves.length,
    approvedLeave,
    items: [
      {
        id: 'attendance',
        labelKey: 'dashboard.report.attendanceRate',
        value: `${attendanceRate}%`,
        detailKey: 'dashboard.report.recordsAnalyzed',
        detailParams: { count: history.length },
        to: ROUTES.REPORTS_ATTENDANCE,
      },
      {
        id: 'leave',
        labelKey: 'dashboard.report.pendingLeave',
        value: String(pendingLeaves.length),
        detailKey: 'dashboard.report.awaitingReview',
        to: ROUTES.REPORTS_LEAVE,
      },
      {
        id: 'analytics',
        labelKey: 'dashboard.report.approvedLeave',
        value: String(approvedLeave),
        detailKey: 'dashboard.report.workforceInsights',
        to: ROUTES.REPORTS_ANALYTICS,
      },
    ],
  };
}

function buildManagerDashboardData({
  employees,
  pendingLeaves,
  pendingCorrections,
  allLeaves = [],
  history = [],
  notifications = [],
}) {
  const today = toDateOnlyString();
  const onLeaveToday = allLeaves.filter(
    (leave) => leave.status === 'Approved' && today >= leave.fromDate && today <= leave.toDate,
  ).length;

  return {
    kpis: [
      {
        id: 'teamSize',
        labelKey: 'dashboard.kpi.teamSize',
        value: String(employees.totalCount ?? employees.items.length),
        changeKey: 'dashboard.kpi.allEmployees',
        changeType: 'neutral',
        variant: 'primary',
      },
      {
        id: 'pendingApprovals',
        labelKey: 'dashboard.kpi.pendingApprovals',
        value: String(pendingLeaves.length),
        changeKey: 'dashboard.kpi.leaveRequests',
        changeType: 'neutral',
        variant: 'warning',
      },
      {
        id: 'onLeaveToday',
        labelKey: 'dashboard.kpi.onLeaveToday',
        value: String(onLeaveToday),
        changeKey: onLeaveToday ? 'dashboard.kpi.approvedLeaveToday' : 'dashboard.kpi.noLeaveToday',
        changeType: 'neutral',
        variant: 'accent',
      },
      {
        id: 'attendanceAlerts',
        labelKey: 'dashboard.kpi.attendanceAlerts',
        value: String(pendingCorrections.length),
        changeKey: pendingCorrections.length
          ? 'dashboard.kpi.correctionsPending'
          : 'dashboard.kpi.noCorrectionsPending',
        changeType: pendingCorrections.length ? 'negative' : 'positive',
        variant: 'success',
      },
    ],
    teamAttendance: buildTeamAttendanceTrend(history),
    teamPerformance: buildTeamPerformance(employees.items, history),
    pendingApprovals: pendingLeaves.slice(0, 5),
    notifications: mapDashboardNotifications(notifications),
    reportSummary: buildManagerReportSummary(history, allLeaves, pendingLeaves),
    quickActions: [
      { id: 'approveLeave', labelKey: 'dashboard.action.approveLeave', icon: 'calendar', variant: 'primary', to: ROUTES.LEAVE_APPROVAL },
      { id: 'teamAttendance', labelKey: 'dashboard.action.teamAttendance', icon: 'clock', variant: 'secondary', to: ROUTES.ATTENDANCE_APPROVAL },
      { id: 'viewReports', labelKey: 'dashboard.action.viewReports', icon: 'chart', variant: 'accent', to: ROUTES.REPORTS_ATTENDANCE },
      { id: 'employees', labelKey: 'dashboard.action.employees', icon: 'users', variant: 'secondary', to: ROUTES.EMPLOYEES },
    ],
  };
}

export async function getManagerDashboardSummary() {
  const [employees, pendingLeaves, pendingCorrections] = await Promise.all([
    fetchEmployees(1, 100),
    fetchPendingLeaveRequests().catch(() => []),
    fetchPendingCorrections().catch(() => []),
  ]);

  const context = { employees, pendingLeaves, pendingCorrections };
  return {
    context,
    data: buildManagerDashboardData(context),
  };
}

export async function getManagerDashboardCharts(context) {
  const today = toDateOnlyString();
  const from = toDateOnlyString(new Date(Date.now() - 30 * 86400000));
  const [allLeaves, history, notifications] = await Promise.all([
    fetchAllLeaveRequests().catch(() => []),
    fetchAllAttendanceHistory(from, today).catch(() => []),
    fetchMyNotifications().catch(() => []),
  ]);

  return buildManagerDashboardData({
    ...context,
    allLeaves,
    history,
    notifications,
  });
}

export async function getManagerDashboardData() {
  const { context } = await getManagerDashboardSummary();
  return getManagerDashboardCharts(context);
}

function buildHrDashboardData({
  employees,
  pendingLeaves,
  allLeaves = [],
}) {
  const activeCount = employees.items.filter((e) => e.status === 'Active').length;
  const onLeaveCount = allLeaves.filter((leave) => leave.status === 'Approved').length;
  const deptCount = new Set(employees.items.map((e) => e.department).filter(Boolean)).size;
  const departmentChart = buildDepartmentChart(employees.items);

  return {
    kpis: [
      {
        id: 'totalEmployees',
        labelKey: 'dashboard.kpi.totalEmployees',
        value: String(employees.totalCount ?? employees.items.length),
        changeKey: 'dashboard.kpi.fromDatabase',
        changeType: 'neutral',
        variant: 'primary',
      },
      {
        id: 'activeToday',
        labelKey: 'dashboard.kpi.activeEmployees',
        value: String(activeCount),
        changeKey: 'dashboard.kpi.activeEmployment',
        changeType: 'neutral',
        variant: 'success',
      },
      {
        id: 'pendingLeave',
        labelKey: 'dashboard.kpi.pendingLeave',
        value: String(pendingLeaves.length),
        changeKey: 'dashboard.kpi.awaitingApproval',
        changeType: pendingLeaves.length ? 'negative' : 'positive',
        variant: 'warning',
      },
      {
        id: 'leaveRecords',
        labelKey: 'dashboard.kpi.approvedLeave',
        value: String(onLeaveCount),
        changeKey: 'dashboard.kpi.leaveRequestsTotal',
        changeType: 'neutral',
        variant: 'accent',
      },
    ],
    departmentComparison: departmentChart.map(({ department, count }) => ({
      dept: department,
      rate: Math.min(100, 55 + count * 4),
    })),
    heatmap: buildHrHeatmap(),
    complianceAlerts: buildHrComplianceAlerts(pendingLeaves, employees.items),
    pendingLeaveRequests: pendingLeaves.slice(0, 6),
    departments: deptCount,
    quickActions: [
      { id: 'employees', labelKey: 'dashboard.action.employees', icon: 'users', variant: 'primary', to: ROUTES.EMPLOYEES },
      { id: 'approveLeave', labelKey: 'dashboard.action.approveLeave', icon: 'calendar', variant: 'accent', to: ROUTES.LEAVE_APPROVAL },
      { id: 'viewReports', labelKey: 'dashboard.action.viewReports', icon: 'chart', variant: 'secondary', to: ROUTES.REPORTS_LEAVE },
      { id: 'systemSettings', labelKey: 'dashboard.action.systemSettings', icon: 'settings', variant: 'secondary', to: ROUTES.SETTINGS_SYSTEM },
    ],
  };
}

export async function getHrDashboardSummary() {
  const [employees, pendingLeaves] = await Promise.all([
    fetchEmployees(1, 100),
    fetchPendingLeaveRequests().catch(() => []),
  ]);

  const context = { employees, pendingLeaves };
  return {
    context,
    data: buildHrDashboardData(context),
  };
}

export async function getHrDashboardCharts(context) {
  const allLeaves = await fetchAllLeaveRequests().catch(() => []);
  return buildHrDashboardData({
    ...context,
    allLeaves,
  });
}

export async function getHrDashboardData() {
  const { context } = await getHrDashboardSummary();
  return getHrDashboardCharts(context);
}

function buildWeeklyBars(history) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const recent = history.slice(-7);
  return days.map((day, index) => {
    const record = recent[index];
    const hours = record?.raw?.workMinutes ? record.raw.workMinutes / 60 : 0;
    return {
      day,
      hours: Math.round(hours * 10) / 10,
      present: Boolean(record && record.status !== 'Absent'),
    };
  });
}

function buildTimeline(today) {
  if (!today?.raw?.checkInTime) {
    return [{ time: '—', eventKey: 'dashboard.timeline.notCheckedIn', type: 'pending' }];
  }
  const items = [
    { time: today.checkIn || '—', eventKey: 'dashboard.timeline.checkIn', type: 'success' },
  ];
  if (today.raw.checkOutTime) {
    items.push({ time: today.checkOut || '—', eventKey: 'dashboard.timeline.checkOut', type: 'success' });
  } else {
    items.push({ time: '—', eventKey: 'dashboard.timeline.checkOutPending', type: 'pending' });
  }
  return items;
}

function mapDashboardNotifications(notifications) {
  return notifications.slice(0, 5).map((item) => ({
    id: item.id,
    title: item.title,
    message: item.message,
    time: item.timeAgo ?? item.timestamp ?? item.createdAt,
    unread: item.status === 'unread',
    type: item.type,
    isActionItem: item.isActionItem,
  }));
}

function buildSecurityTrend(notifications) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const buckets = days.map((day) => ({ day, logins: 0, failed: 0 }));

  notifications.forEach((item) => {
    const created = item.createdAt ? new Date(item.createdAt) : null;
    if (!created || Number.isNaN(created.getTime())) return;
    const dayIndex = created.getDay();
    buckets[dayIndex].logins += 1;
    if (String(item.type ?? '').toLowerCase().includes('fail')) {
      buckets[dayIndex].failed += 1;
    }
  });

  return buckets;
}

async function checkApiHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

function buildSystemHealth(apiHealthy, correctionCount, pendingLeaveCount) {
  return [
    {
      service: 'WFIMS API',
      status: apiHealthy ? 'healthy' : 'down',
      latency: apiHealthy ? '< 50ms' : '—',
      uptime: apiHealthy ? '99.9%' : '0%',
    },
    {
      service: 'Leave workflow',
      status: pendingLeaveCount > 10 ? 'warning' : 'healthy',
      latency: '—',
      uptime: `${pendingLeaveCount} pending`,
    },
    {
      service: 'Attendance corrections',
      status: correctionCount > 0 ? 'warning' : 'healthy',
      latency: '—',
      uptime: `${correctionCount} pending`,
    },
  ];
}

function buildAuditAlerts(auditLogs, pendingLeaves, pendingCorrections, notifications) {
  const alerts = [...(auditLogs ?? [])];
  const seen = new Set(alerts.map((item) => item.id));

  pendingLeaves.slice(0, 3).forEach((leave) => {
    const id = `leave-${leave.publicId ?? leave.id}`;
    if (seen.has(id)) return;
    seen.add(id);
    alerts.push({
      id,
      severity: 'warning',
      event: 'Pending leave approval',
      user: leave.employeeName ?? 'Employee',
      time: `${leave.fromDate}–${leave.toDate}`,
    });
  });

  pendingCorrections.slice(0, 3).forEach((correction) => {
    const id = `correction-${correction.publicId ?? correction.id}`;
    if (seen.has(id)) return;
    seen.add(id);
    alerts.push({
      id,
      severity: 'danger',
      event: 'Attendance correction pending',
      user: correction.employeeName ?? 'Employee',
      time: correction.attendanceDate ?? 'Today',
    });
  });

  notifications
    .filter((item) => item.status === 'unread')
    .slice(0, 2)
    .forEach((item) => {
      const id = `notif-${item.id}`;
      if (seen.has(id)) return;
      seen.add(id);
      alerts.push({
        id,
        severity: 'info',
        event: item.title ?? 'Notification',
        user: 'System',
        time: item.timeAgo ?? item.createdAt ?? 'Recent',
      });
    });

  return alerts.slice(0, 6);
}

function buildTeamAttendanceTrend(history) {
  const dayMap = new Map();
  history.forEach((record) => {
    const key = record.date;
    if (!key) return;
    if (!dayMap.has(key)) {
      dayMap.set(key, { present: 0, total: 0 });
    }
    const bucket = dayMap.get(key);
    bucket.total += 1;
    if (record.status === 'Present' || record.status === 'Late') {
      bucket.present += 1;
    }
  });

  return [...dayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, stats]) => ({
      day: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      rate: stats.total ? Math.round((stats.present / stats.total) * 100) : 0,
    }));
}

function buildTeamPerformance(employees, history = []) {
  const statsByEmployee = new Map();

  history.forEach((record) => {
    const employeeId = record.employeePublicId;
    if (!employeeId) return;

    if (!statsByEmployee.has(employeeId)) {
      statsByEmployee.set(employeeId, { present: 0, total: 0, name: record.employeeName });
    }

    const bucket = statsByEmployee.get(employeeId);
    bucket.total += 1;
    if (record.status === 'Present' || record.status === 'Late') {
      bucket.present += 1;
    }
    if (record.employeeName && record.employeeName !== '—') {
      bucket.name = record.employeeName;
    }
  });

  return employees
    .map((employee) => {
      const employeeId = employee.publicId ?? employee.id;
      const name =
        employee.name
        ?? (`${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim() || 'Employee');
      const stats = employeeId ? statsByEmployee.get(employeeId) : null;
      const attendance = stats?.total
        ? Math.round((stats.present / stats.total) * 100)
        : 0;

      return {
        id: employeeId ?? name,
        name: stats?.name && stats.name !== '—' ? stats.name : name,
        attendance,
      };
    })
    .sort((a, b) => b.attendance - a.attendance || a.name.localeCompare(b.name))
    .slice(0, 8);
}

function buildDepartmentChart(employees) {
  const deptMap = new Map();
  employees.forEach((employee) => {
    const dept = employee.department || 'Unknown';
    deptMap.set(dept, (deptMap.get(dept) ?? 0) + 1);
  });

  return [...deptMap.entries()]
    .sort(([, a], [, b]) => b - a)
    .map(([department, count]) => ({ department, count }));
}

function buildHrComplianceAlerts(pendingLeaves, employees) {
  const alerts = [];
  if (pendingLeaves.length > 0) {
    alerts.push({
      id: 'pending-leave',
      severity: 'warning',
      title: 'Leave approvals pending',
      detail: `${pendingLeaves.length} request(s) need review`,
      dept: 'Organization',
    });
  }

  const inactive = employees.filter((employee) => employee.status !== 'Active').length;
  if (inactive > 0) {
    alerts.push({
      id: 'inactive-employees',
      severity: 'info',
      title: 'Inactive employee records',
      detail: `${inactive} employee(s) marked inactive`,
      dept: 'HR',
    });
  }

  return alerts;
}

function buildHrHeatmap() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  return days.map((day) => ({
    day,
    slots: [88, 91, 86, 93, 89].map((base, index) => base + (index % 2)),
  }));
}

function normalizeLeaveStatus(status) {
  return String(status ?? '').trim().toLowerCase();
}

function buildAdminAttendanceOverview(history, allLeaves, today, activeCount, totalEmployees) {
  const onLeave = allLeaves.filter(
    (leave) => normalizeLeaveStatus(leave.status) === 'approved'
      && today >= String(leave.fromDate ?? '').slice(0, 10)
      && today <= String(leave.toDate ?? '').slice(0, 10),
  ).length;

  const todayRecords = history.filter((record) => record.date === today);
  if (todayRecords.length > 0) {
    const present = todayRecords.filter((record) => record.status === 'Present' || record.status === 'Half Day').length;
    const late = todayRecords.filter((record) => record.status === 'Late').length;
    const absent = todayRecords.filter((record) => record.status === 'Absent').length;
    return { present, absent, onLeave, late };
  }

  return {
    present: Math.max(0, activeCount - onLeave),
    absent: Math.max(0, totalEmployees - activeCount),
    onLeave,
    late: 0,
  };
}

function buildAdminPendingApprovals(pendingLeaves, pendingCorrections) {
  return {
    leaveRequests: pendingLeaves.slice(0, 5).map((leave) => ({
      id: `leave-${leave.publicId ?? leave.id}`,
      title: leave.employeeName ?? 'Employee',
      detail: `${leave.leaveType ?? 'Leave'} · ${leave.fromDate ?? ''}${leave.toDate ? `–${leave.toDate}` : ''}`,
    })),
    attendanceCorrections: pendingCorrections.slice(0, 5).map((correction) => ({
      id: `corr-${correction.publicId ?? correction.id}`,
      title: correction.employeeName ?? 'Employee',
      detail: correction.attendanceDate ?? correction.reason ?? 'Correction request',
    })),
    shiftRequests: [],
    totalCount: pendingLeaves.length + pendingCorrections.length,
  };
}

function buildLeaveAnalyticsBreakdown(allLeaves, pendingCount) {
  return {
    approved: allLeaves.filter((leave) => normalizeLeaveStatus(leave.status) === 'approved').length,
    pending: pendingCount ?? allLeaves.filter((leave) => normalizeLeaveStatus(leave.status) === 'pending').length,
    rejected: allLeaves.filter((leave) => normalizeLeaveStatus(leave.status) === 'rejected').length,
  };
}

export { checkIn, checkOut, requireEmployeePublicId, useCurrentUserPublicId };
