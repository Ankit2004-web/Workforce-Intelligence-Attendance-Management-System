export const REPORT_DEPARTMENTS = [
  'All Departments',
  'Engineering',
  'Sales',
  'Marketing',
  'Operations',
  'HR',
  'Finance',
];

export const REPORT_TEAMS = ['All Teams', 'Team Alpha', 'Team Beta', 'Team Gamma'];

export const REPORT_EMPLOYEES = [
  'All Employees',
  'Neha Gupta',
  'Rahul Mehta',
  'Sneha Reddy',
  'Vikram Singh',
  'Kavita Nair',
  'Deepak Iyer',
  'Meera Patel',
  'Priya Sharma',
  'Sanjay Rao',
  'Nina Patel',
];

export const REPORT_LOCATIONS = ['All Locations', 'Bengaluru', 'Hyderabad', 'Chennai', 'Mumbai', 'Remote'];

export const REPORT_MANAGERS = ['All Managers', 'Neha Gupta', 'Rahul Mehta', 'Sneha Reddy', 'Vikram Singh'];

export const ATTENDANCE_STATUSES = ['All Statuses', 'Present', 'Absent', 'Late', 'On Leave'];

export const LEAVE_TYPES = [
  'All Types',
  'Annual Leave',
  'Sick Leave',
  'Personal Leave',
  'Maternity Leave',
  'Unpaid Leave',
];

export const CHART_COLORS = {
  primary: '#1F6FEB',
  success: '#0E9F6E',
  accent: '#7C3AED',
  warning: '#F59E0B',
  danger: '#DC2626',
  slate: '#64748B',
  palette: ['#1F6FEB', '#0E9F6E', '#7C3AED', '#F59E0B', '#DC2626', '#64748B', '#06b6d4', '#ec4899'],
};

export const ATTENDANCE_DAILY_TREND = [
  { date: 'Jun 1', present: 142, absent: 8, late: 12 },
  { date: 'Jun 2', present: 138, absent: 11, late: 15 },
  { date: 'Jun 3', present: 145, absent: 6, late: 9 },
  { date: 'Jun 4', present: 140, absent: 9, late: 14 },
  { date: 'Jun 5', present: 136, absent: 12, late: 18 },
  { date: 'Jun 6', present: 98, absent: 4, late: 5 },
  { date: 'Jun 7', present: 95, absent: 3, late: 4 },
  { date: 'Jun 8', present: 144, absent: 7, late: 11 },
  { date: 'Jun 9', present: 141, absent: 10, late: 13 },
  { date: 'Jun 10', present: 143, absent: 8, late: 10 },
];

export const ATTENDANCE_WEEKLY = [
  { week: 'Week 1', rate: 94.2 },
  { week: 'Week 2', rate: 92.8 },
  { week: 'Week 3', rate: 95.1 },
  { week: 'Week 4', rate: 93.6 },
];

export const ATTENDANCE_DISTRIBUTION = [
  { name: 'Present', value: 78, color: CHART_COLORS.success },
  { name: 'Late', value: 12, color: CHART_COLORS.warning },
  { name: 'Absent', value: 6, color: CHART_COLORS.danger },
  { name: 'On Leave', value: 4, color: CHART_COLORS.accent },
];

export const ATTENDANCE_REPORT_TABLE = [
  { id: 1, employee: 'Neha Gupta', department: 'Engineering', presentDays: 21, absentDays: 1, lateCount: 2, attendancePct: 95.5 },
  { id: 2, employee: 'Rahul Mehta', department: 'Engineering', presentDays: 20, absentDays: 2, lateCount: 3, attendancePct: 90.9 },
  { id: 3, employee: 'Sneha Reddy', department: 'Sales', presentDays: 22, absentDays: 0, lateCount: 1, attendancePct: 100 },
  { id: 4, employee: 'Vikram Singh', department: 'Marketing', presentDays: 19, absentDays: 3, lateCount: 4, attendancePct: 86.4 },
  { id: 5, employee: 'Kavita Nair', department: 'HR', presentDays: 21, absentDays: 1, lateCount: 0, attendancePct: 95.5 },
  { id: 6, employee: 'Deepak Iyer', department: 'Finance', presentDays: 20, absentDays: 2, lateCount: 2, attendancePct: 90.9 },
  { id: 7, employee: 'Meera Patel', department: 'Finance', presentDays: 18, absentDays: 4, lateCount: 5, attendancePct: 81.8 },
  { id: 8, employee: 'Priya Sharma', department: 'Engineering', presentDays: 22, absentDays: 0, lateCount: 1, attendancePct: 100 },
  { id: 9, employee: 'Sanjay Rao', department: 'Operations', presentDays: 21, absentDays: 1, lateCount: 3, attendancePct: 95.5 },
  { id: 10, employee: 'Nina Patel', department: 'Operations', presentDays: 20, absentDays: 2, lateCount: 2, attendancePct: 90.9 },
];

export const ATTENDANCE_KPIS = {
  attendanceRate: { value: '93.4%', change: '+1.2% vs last month', changeType: 'positive' },
  presentEmployees: { value: '142', change: 'of 152 total', changeType: 'neutral' },
  lateArrivals: { value: '18', change: '-3 vs last week', changeType: 'positive' },
  absentEmployees: { value: '12', change: '+2 vs last week', changeType: 'negative' },
};

export const LEAVE_TYPE_DISTRIBUTION = [
  { name: 'Annual Leave', value: 45, color: CHART_COLORS.primary },
  { name: 'Sick Leave', value: 28, color: CHART_COLORS.danger },
  { name: 'Personal Leave', value: 15, color: CHART_COLORS.accent },
  { name: 'Maternity Leave', value: 8, color: CHART_COLORS.success },
  { name: 'Unpaid Leave', value: 4, color: CHART_COLORS.slate },
];

export const LEAVE_MONTHLY_TRENDS = [
  { month: 'Jan', requests: 32, approved: 28, rejected: 4 },
  { month: 'Feb', requests: 28, approved: 24, rejected: 4 },
  { month: 'Mar', requests: 35, approved: 30, rejected: 5 },
  { month: 'Apr', requests: 42, approved: 36, rejected: 6 },
  { month: 'May', requests: 38, approved: 32, rejected: 6 },
  { month: 'Jun', requests: 45, approved: 38, rejected: 7 },
];

export const LEAVE_DEPARTMENT_COMPARISON = [
  { department: 'Engineering', days: 86 },
  { department: 'Sales', days: 62 },
  { department: 'Marketing', days: 48 },
  { department: 'Operations', days: 54 },
  { department: 'HR', days: 32 },
  { department: 'Finance', days: 41 },
];

export const LEAVE_REPORT_TABLE = [
  { id: 1, employee: 'Neha Gupta', leaveType: 'Annual Leave', days: 3, status: 'Approved', department: 'Engineering' },
  { id: 2, employee: 'Rahul Mehta', leaveType: 'Sick Leave', days: 2, status: 'Approved', department: 'Engineering' },
  { id: 3, employee: 'Sneha Reddy', leaveType: 'Personal Leave', days: 1, status: 'Pending', department: 'Sales' },
  { id: 4, employee: 'Vikram Singh', leaveType: 'Annual Leave', days: 5, status: 'Rejected', department: 'Marketing' },
  { id: 5, employee: 'Kavita Nair', leaveType: 'Sick Leave', days: 1, status: 'Approved', department: 'HR' },
  { id: 6, employee: 'Deepak Iyer', leaveType: 'Annual Leave', days: 4, status: 'Approved', department: 'Finance' },
  { id: 7, employee: 'Meera Patel', leaveType: 'Maternity Leave', days: 60, status: 'Approved', department: 'Finance' },
  { id: 8, employee: 'Priya Sharma', leaveType: 'Annual Leave', days: 2, status: 'Pending', department: 'Engineering' },
  { id: 9, employee: 'Sanjay Rao', leaveType: 'Unpaid Leave', days: 3, status: 'Approved', department: 'Operations' },
  { id: 10, employee: 'Nina Patel', leaveType: 'Sick Leave', days: 1, status: 'Approved', department: 'Operations' },
];

export const LEAVE_KPIS = {
  totalRequests: { value: '156', change: '+12 this month', changeType: 'neutral' },
  approved: { value: '128', change: '82% approval rate', changeType: 'positive' },
  rejected: { value: '18', change: '-2 vs last month', changeType: 'positive' },
  utilization: { value: '68.4%', change: '+3.1% vs target', changeType: 'neutral' },
};

export const WORKFORCE_KPIS = {
  productivityScore: { value: '87.2', change: '+2.4 pts vs Q1', changeType: 'positive' },
  attendanceCompliance: { value: '93.4%', change: '+1.2% MoM', changeType: 'positive' },
  leaveUtilization: { value: '68.4%', change: 'Within policy range', changeType: 'neutral' },
  engagementIndex: { value: '82.1', change: '+0.8 pts', changeType: 'positive' },
};

export const DEPT_PERFORMANCE = [
  { department: 'Engineering', score: 91, attendance: 94, productivity: 88 },
  { department: 'Sales', score: 86, attendance: 92, productivity: 85 },
  { department: 'Marketing', score: 78, attendance: 87, productivity: 79 },
  { department: 'Operations', score: 84, attendance: 91, productivity: 83 },
  { department: 'HR', score: 92, attendance: 96, productivity: 90 },
  { department: 'Finance', score: 80, attendance: 88, productivity: 81 },
];

export const WORKFORCE_ATTENDANCE_TREND = [
  { month: 'Jan', rate: 91.2 },
  { month: 'Feb', rate: 92.1 },
  { month: 'Mar', rate: 90.8 },
  { month: 'Apr', rate: 93.5 },
  { month: 'May', rate: 92.8 },
  { month: 'Jun', rate: 93.4 },
];

export const WORKFORCE_DISTRIBUTION = [
  { name: 'Engineering', value: 42, color: CHART_COLORS.primary },
  { name: 'Sales', value: 28, color: CHART_COLORS.success },
  { name: 'Marketing', value: 18, color: CHART_COLORS.accent },
  { name: 'Operations', value: 24, color: CHART_COLORS.warning },
  { name: 'HR', value: 12, color: CHART_COLORS.danger },
  { name: 'Finance', value: 28, color: CHART_COLORS.slate },
];

export const MONTHLY_PRODUCTIVITY = [
  { month: 'Jan', score: 82.1 },
  { month: 'Feb', score: 83.4 },
  { month: 'Mar', score: 81.9 },
  { month: 'Apr', score: 85.2 },
  { month: 'May', score: 86.1 },
  { month: 'Jun', score: 87.2 },
];

export const ATTENDANCE_HEATMAP = {
  departments: ['Engineering', 'Sales', 'Marketing', 'Operations', 'HR', 'Finance'],
  weeks: ['W1', 'W2', 'W3', 'W4'],
  values: [
    [94, 92, 95, 93],
    [91, 93, 90, 92],
    [85, 87, 84, 86],
    [90, 91, 89, 92],
    [96, 95, 97, 96],
    [88, 86, 89, 87],
  ],
};

export const LEAVE_HEATMAP = {
  departments: ['Engineering', 'Sales', 'Marketing', 'Operations', 'HR', 'Finance'],
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  values: [
    [62, 58, 71, 68, 74, 86],
    [48, 52, 45, 58, 55, 62],
    [35, 38, 42, 40, 45, 48],
    [42, 44, 48, 50, 52, 54],
    [22, 25, 28, 24, 30, 32],
    [38, 35, 40, 42, 38, 41],
  ],
};

export const TOP_PERFORMING_DEPARTMENTS = [
  { rank: 1, name: 'HR', score: 92, trend: '+3.2%' },
  { rank: 2, name: 'Engineering', score: 91, trend: '+2.1%' },
  { rank: 3, name: 'Sales', score: 86, trend: '+1.8%' },
];

export const HIGHEST_LEAVE_UTILIZATION = [
  { department: 'Engineering', utilization: 86, employees: 42 },
  { department: 'Sales', utilization: 62, employees: 28 },
  { department: 'Operations', utilization: 54, employees: 24 },
];

export const ATTENDANCE_RISK_AREAS = [
  { area: 'Marketing — Late Arrivals', risk: 'High', score: 72, detail: '14% late rate in Week 3' },
  { area: 'Finance — Absenteeism', risk: 'Medium', score: 81, detail: '4 unplanned absences' },
  { area: 'Operations — Shift Coverage', risk: 'Medium', score: 78, detail: '2 understaffed days' },
];

export function filterAttendanceTable(data, filters) {
  return data.filter((row) => {
    if (filters.department && filters.department !== 'All Departments' && row.department !== filters.department) return false;
    if (filters.employee && filters.employee !== 'All Employees' && row.employee !== filters.employee) return false;
    return true;
  });
}

export function filterLeaveTable(data, filters) {
  return data.filter((row) => {
    if (filters.leaveType && filters.leaveType !== 'All Types' && row.leaveType !== filters.leaveType) return false;
    if (filters.department && filters.department !== 'All Departments' && row.department !== filters.department) return false;
    if (filters.status && filters.status !== 'All Statuses' && row.status !== filters.status) return false;
    return true;
  });
}

export function getHeatmapColor(value, min, max) {
  const ratio = (value - min) / (max - min || 1);
  if (ratio >= 0.85) return '#0E9F6E';
  if (ratio >= 0.7) return '#1F6FEB';
  if (ratio >= 0.55) return '#F59E0B';
  return '#DC2626';
}

export function getLeaveHeatmapColor(value, min, max) {
  const ratio = (value - min) / (max - min || 1);
  if (ratio >= 0.8) return '#DC2626';
  if (ratio >= 0.6) return '#F59E0B';
  if (ratio >= 0.4) return '#1F6FEB';
  return '#0E9F6E';
}
