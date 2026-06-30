import { ROUTES } from './routeConfig';

const prefetched = new Set();

const DASHBOARD_ROUTES = [
  ROUTES.DASHBOARD_EMPLOYEE,
  ROUTES.DASHBOARD_MANAGER,
  ROUTES.DASHBOARD_HR,
  ROUTES.DASHBOARD_ADMIN,
];

const ROUTE_PREFETCH = {
  [ROUTES.DASHBOARD_EMPLOYEE]: () => import('../pages/Dashboard/EmployeeDashboardPage'),
  [ROUTES.DASHBOARD_MANAGER]: () => import('../pages/Dashboard/ManagerDashboardPage'),
  [ROUTES.DASHBOARD_HR]: () => import('../pages/Dashboard/HRDashboardPage'),
  [ROUTES.DASHBOARD_ADMIN]: () => import('../pages/Dashboard/AdminDashboardPage'),
  [ROUTES.EMPLOYEES]: () => import('../pages/Employee/EmployeeListPage'),
  [ROUTES.EMPLOYEE_ADD]: () => import('../pages/Employee/EmployeeFormPage'),
  [ROUTES.ATTENDANCE]: () => import('../pages/Attendance/AttendanceDashboardPage'),
  [ROUTES.ATTENDANCE_HISTORY]: () => import('../pages/Attendance/AttendanceHistoryPage'),
  [ROUTES.ATTENDANCE_APPROVAL]: () => import('../pages/Attendance/AttendanceApprovalPage'),
  [ROUTES.LEAVE_APPLY]: () => import('../pages/Leave/ApplyLeavePage'),
  [ROUTES.LEAVE_HISTORY]: () => import('../pages/Leave/LeaveHistoryPage'),
  [ROUTES.LEAVE_APPROVAL]: () => import('../pages/Leave/LeaveApprovalPage'),
  [ROUTES.SHIFT_CALENDAR]: () => import('../pages/Shift/ShiftCalendarPage'),
  [ROUTES.SHIFT_ASSIGNMENT]: () => import('../pages/Shift/ShiftAssignmentPage'),
  [ROUTES.NOTIFICATIONS]: () => import('../pages/Notifications/NotificationCenterPage'),
  [ROUTES.REPORTS_ATTENDANCE]: () => import('../pages/Reports/AttendanceReportPage'),
  [ROUTES.REPORTS_LEAVE]: () => import('../pages/Reports/LeaveReportPage'),
  [ROUTES.REPORTS_ANALYTICS]: () => import('../pages/Reports/WorkforceAnalyticsPage'),
  [ROUTES.USERS]: () => import('../pages/UserManagement/UsersPage'),
  [ROUTES.ROLES]: () => import('../pages/UserManagement/RolesPage'),
  [ROUTES.PERMISSIONS]: () => import('../pages/UserManagement/PermissionsPage'),
  [ROUTES.SETTINGS_PROFILE]: () => import('../pages/Settings/ProfileSettingsPage'),
  [ROUTES.SETTINGS_SYSTEM]: () => import('../pages/Settings/SystemSettingsPage'),
  [ROUTES.LOGIN]: () => import('../pages/Authentication/LoginPage'),
  [ROUTES.LOGIN_EMPLOYEE]: () => import('../pages/Authentication/EmployeeLoginPage'),
  [ROUTES.LOGIN_MANAGER]: () => import('../pages/Authentication/ManagerLoginPage'),
  [ROUTES.LOGIN_HR]: () => import('../pages/Authentication/HRLoginPage'),
  [ROUTES.LOGIN_ADMIN]: () => import('../pages/Authentication/AdminLoginPage'),
};

function resolvePrefetchPath(pathname) {
  if (ROUTE_PREFETCH[pathname]) return pathname;
  if (pathname.startsWith('/employees/edit/')) return ROUTES.EMPLOYEE_ADD;
  if (pathname.match(/^\/employees\/[^/]+$/)) return ROUTES.EMPLOYEES;
  if (pathname.startsWith('/dashboard')) return pathname;
  return pathname;
}

export function prefetchRoute(pathname) {
  const path = resolvePrefetchPath(pathname);
  const loader = ROUTE_PREFETCH[path];
  if (!loader || prefetched.has(path)) return;

  prefetched.add(path);
  void loader();
}

export function prefetchDashboardRoutes() {
  DASHBOARD_ROUTES.forEach(prefetchRoute);
}
