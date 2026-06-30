export const employeeDashboardData = {
  kpis: [
    {
      label: "Today's Status",
      value: 'Present',
      change: 'Checked in at 8:42 AM',
      changeType: 'positive',
      variant: 'success',
    },
    {
      label: 'Monthly Attendance %',
      value: '96.2%',
      change: '+2.1% vs last month',
      changeType: 'positive',
      variant: 'primary',
    },
    {
      label: 'Leave Balance',
      value: '12 days',
      change: 'Annual: 8 · Sick: 4',
      changeType: 'neutral',
      variant: 'accent',
    },
    {
      label: 'Pending Requests',
      value: '2',
      change: '1 leave · 1 correction',
      changeType: 'neutral',
      variant: 'warning',
    },
  ],
  weeklyAttendance: [
    { day: 'Mon', hours: 8.5, present: true },
    { day: 'Tue', hours: 8.2, present: true },
    { day: 'Wed', hours: 7.8, present: true },
    { day: 'Thu', hours: 8.0, present: true },
    { day: 'Fri', hours: 6.5, present: true },
    { day: 'Sat', hours: 0, present: false },
    { day: 'Sun', hours: 0, present: false },
  ],
  timeline: [
    { time: '8:42 AM', event: 'Check In', type: 'success' },
    { time: '12:30 PM', event: 'Break Start', type: 'neutral' },
    { time: '1:15 PM', event: 'Break End', type: 'neutral' },
    { time: '—', event: 'Check Out pending', type: 'pending' },
  ],
  notifications: [
    { id: 1, title: 'Leave request approved', message: 'Your annual leave for Jun 10–12 was approved.', time: '2h ago', unread: true },
    { id: 2, title: 'Attendance reminder', message: 'Remember to check out before leaving today.', time: '4h ago', unread: true },
    { id: 3, title: 'Policy update', message: 'Updated remote work policy is now available.', time: '1d ago', unread: false },
  ],
  leaveBalance: [
    { type: 'Annual Leave', used: 8, total: 20, color: 'primary' },
    { type: 'Sick Leave', used: 3, total: 10, color: 'success' },
    { type: 'Personal Leave', used: 1, total: 5, color: 'accent' },
  ],
  quickActions: [
    { label: 'Check In', icon: 'login', variant: 'primary' },
    { label: 'Check Out', icon: 'logout', variant: 'secondary' },
    { label: 'Apply Leave', icon: 'calendar', variant: 'accent' },
  ],
};

export const managerDashboardData = {
  kpis: [
    {
      label: 'Team Present Today',
      value: '18 / 22',
      change: '82% attendance rate',
      changeType: 'positive',
      variant: 'success',
    },
    {
      label: 'Late Arrivals',
      value: '3',
      change: '2 within grace period',
      changeType: 'warning',
      variant: 'warning',
    },
    {
      label: 'Pending Approvals',
      value: '7',
      change: '4 leave · 3 attendance',
      changeType: 'neutral',
      variant: 'primary',
    },
    {
      label: 'Employees On Leave',
      value: '4',
      change: '2 annual · 2 sick',
      changeType: 'neutral',
      variant: 'accent',
    },
  ],
  teamTrend: [
    { week: 'W1', rate: 88 },
    { week: 'W2', rate: 91 },
    { week: 'W3', rate: 85 },
    { week: 'W4', rate: 93 },
    { week: 'W5', rate: 90 },
    { week: 'W6', rate: 94 },
  ],
  approvalQueue: [
    { id: 1, employee: 'Neha Gupta', type: 'Leave', detail: 'Jun 15–17 · Annual', priority: 'high' },
    { id: 2, employee: 'Rahul Mehta', type: 'Attendance', detail: 'Missing check-out · Jun 1', priority: 'medium' },
    { id: 3, employee: 'Sneha Reddy', type: 'Leave', detail: 'Jun 20 · Sick', priority: 'medium' },
    { id: 4, employee: 'Vikram Singh', type: 'Leave', detail: 'Extension request · Jun 8', priority: 'low' },
  ],
  teamPerformance: [
    { name: 'Neha Gupta', attendance: 98, punctuality: 95 },
    { name: 'Rahul Mehta', attendance: 92, punctuality: 88 },
    { name: 'Sneha Reddy', attendance: 96, punctuality: 94 },
    { name: 'Vikram Singh', attendance: 89, punctuality: 82 },
    { name: 'Anita Desai', attendance: 97, punctuality: 96 },
  ],
  quickActions: [
    { label: 'Approve Attendance', icon: 'check', variant: 'primary' },
    { label: 'Approve Leave', icon: 'calendar', variant: 'success' },
    { label: 'Manage Employees', icon: 'users', variant: 'accent' },
  ],
};

export const hrDashboardData = {
  kpis: [
    {
      label: 'Organization Attendance Rate',
      value: '93.4%',
      change: '+1.2% vs last month',
      changeType: 'positive',
      variant: 'primary',
    },
    {
      label: 'Open Exceptions',
      value: '24',
      change: '8 critical · 16 standard',
      changeType: 'negative',
      variant: 'warning',
    },
    {
      label: 'Leave Utilization',
      value: '67%',
      change: 'On track for Q2 targets',
      changeType: 'positive',
      variant: 'success',
    },
    {
      label: 'Policy Violations',
      value: '5',
      change: '3 resolved this week',
      changeType: 'neutral',
      variant: 'danger',
    },
  ],
  departmentComparison: [
    { dept: 'Engineering', rate: 95 },
    { dept: 'Sales', rate: 91 },
    { dept: 'Marketing', rate: 88 },
    { dept: 'Operations', rate: 94 },
    { dept: 'HR', rate: 97 },
    { dept: 'Finance', rate: 92 },
  ],
  heatmap: [
    { day: 'Mon', slots: [92, 88, 95, 90, 87] },
    { day: 'Tue', slots: [94, 91, 93, 89, 90] },
    { day: 'Wed', slots: [90, 85, 92, 88, 86] },
    { day: 'Thu', slots: [93, 89, 94, 91, 88] },
    { day: 'Fri', slots: [88, 82, 90, 85, 84] },
  ],
  complianceAlerts: [
    { id: 1, title: 'Overtime threshold exceeded', dept: 'Engineering', severity: 'high' },
    { id: 2, title: 'Missing break compliance', dept: 'Operations', severity: 'medium' },
    { id: 3, title: 'Leave balance negative', dept: 'Sales', severity: 'high' },
    { id: 4, title: 'Late arrival pattern detected', dept: 'Marketing', severity: 'low' },
  ],
  quickActions: [
    { label: 'Review Policies', icon: 'document', variant: 'primary' },
    { label: 'Generate Reports', icon: 'chart', variant: 'success' },
    { label: 'Review Exceptions', icon: 'alert', variant: 'warning' },
  ],
};

export const adminDashboardData = {
  kpis: [
    {
      label: 'Active Users',
      value: '1,247',
      change: '+32 today',
      changeType: 'positive',
      variant: 'primary',
    },
    {
      label: 'Failed Logins',
      value: '18',
      change: '-5 vs yesterday',
      changeType: 'positive',
      variant: 'danger',
    },
    {
      label: 'System Health',
      value: '99.8%',
      change: 'All services operational',
      changeType: 'positive',
      variant: 'success',
    },
    {
      label: 'Notification Success Rate',
      value: '99.2%',
      change: '12 failed deliveries',
      changeType: 'neutral',
      variant: 'accent',
    },
  ],
  securityTrend: [
    { day: 'Mon', logins: 1240, failed: 22 },
    { day: 'Tue', logins: 1180, failed: 18 },
    { day: 'Wed', logins: 1310, failed: 15 },
    { day: 'Thu', logins: 1290, failed: 20 },
    { day: 'Fri', logins: 1150, failed: 12 },
    { day: 'Sat', logins: 320, failed: 8 },
    { day: 'Sun', logins: 280, failed: 5 },
  ],
  apiHealth: [
    { service: 'Auth API', status: 'healthy', latency: '45ms', uptime: '99.99%' },
    { service: 'Attendance API', status: 'healthy', latency: '62ms', uptime: '99.95%' },
    { service: 'Leave API', status: 'healthy', latency: '58ms', uptime: '99.97%' },
    { service: 'Notification API', status: 'degraded', latency: '180ms', uptime: '99.80%' },
    { service: 'Report API', status: 'healthy', latency: '95ms', uptime: '99.92%' },
  ],
  auditAlerts: [
    { id: 1, event: 'Role permission modified', user: 'admin@nmrk.com', time: '10 min ago', severity: 'medium' },
    { id: 2, event: 'Bulk user import completed', user: 'system', time: '1h ago', severity: 'low' },
    { id: 3, event: 'Failed SSO attempt (3x)', user: 'unknown@external.com', time: '2h ago', severity: 'high' },
    { id: 4, event: 'API key rotated', user: 'admin@nmrk.com', time: '4h ago', severity: 'low' },
  ],
  quickActions: [
    { label: 'Manage Roles', icon: 'shield', variant: 'primary' },
    { label: 'System Configuration', icon: 'settings', variant: 'accent' },
    { label: 'User Administration', icon: 'users', variant: 'success' },
  ],
};
