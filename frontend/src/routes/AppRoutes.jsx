import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout, AuthLayout } from '../layouts';
import AttendanceLeaveGuard from '../pages/Attendance/AttendanceLeaveGuard';
import RoleAccessGuard from './RoleAccessGuard';
import { ROUTES } from './routeConfig';
import { getDashboardRouteForRole, getCurrentRoleCode } from '../config/roleAccess';
import {
  LoginPage,
  GoogleCallbackPage,
  MicrosoftCallbackPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  EmployeeDashboardPage,
  ManagerDashboardPage,
  HRDashboardPage,
  AdminDashboardPage,
  EmployeeListPage,
  EmployeeDetailsPage,
  EmployeeFormPage,
  AttendanceDashboardPage,
  AttendanceHistoryPage,
  AttendanceApprovalPage,
  ApplyLeavePage,
  LeaveHistoryPage,
  LeaveApprovalPage,
  ShiftAssignmentPage,
  ShiftCalendarPage,
  NotificationCenterPage,
  NotificationPreferencesPage,
  AttendanceReportPage,
  LeaveReportPage,
  WorkforceAnalyticsPage,
  UsersPage,
  RolesPage,
  PermissionsPage,
  ProfileSettingsPage,
  SettingsNotificationPreferencesPage,
  SystemSettingsPage,
  SuccessPage,
} from './lazyPages';

function RouteFallback() {
  return (
    <div className="app-route-loading" role="status" aria-live="polite">
      Loading…
    </div>
  );
}

function DashboardRedirect() {
  const roleCode = getCurrentRoleCode() ?? 'employee';
  return <Navigate to={getDashboardRouteForRole(roleCode)} replace />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.GOOGLE_CALLBACK} element={<GoogleCallbackPage />} />
        <Route path={ROUTES.MICROSOFT_CALLBACK} element={<MicrosoftCallbackPage />} />
        <Route path={ROUTES.LOGIN_ADMIN} element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN_HR} element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN_MANAGER} element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN_EMPLOYEE} element={<Navigate to={ROUTES.LOGIN} replace />} />

        <Route element={<AuthLayout />}>
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        </Route>

        <Route element={<RoleAccessGuard />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardRedirect />} />
            <Route path={ROUTES.DASHBOARD_EMPLOYEE} element={<EmployeeDashboardPage />} />
            <Route path={ROUTES.DASHBOARD_MANAGER} element={<ManagerDashboardPage />} />
            <Route path={ROUTES.DASHBOARD_HR} element={<HRDashboardPage />} />
            <Route path={ROUTES.DASHBOARD_ADMIN} element={<AdminDashboardPage />} />
            <Route path={ROUTES.EMPLOYEES} element={<EmployeeListPage />} />
            <Route path={`${ROUTES.EMPLOYEE_ADD}`} element={<EmployeeFormPage />} />
            <Route path={`${ROUTES.EMPLOYEE_EDIT}/:id`} element={<EmployeeFormPage />} />
            <Route path={`${ROUTES.EMPLOYEES}/:id`} element={<EmployeeDetailsPage />} />
            <Route
              path={ROUTES.ATTENDANCE}
              element={(
                <AttendanceLeaveGuard>
                  <AttendanceDashboardPage />
                </AttendanceLeaveGuard>
              )}
            />
            <Route
              path={ROUTES.ATTENDANCE_HISTORY}
              element={(
                <AttendanceLeaveGuard>
                  <AttendanceHistoryPage />
                </AttendanceLeaveGuard>
              )}
            />
            <Route path={ROUTES.ATTENDANCE_APPROVAL} element={<AttendanceApprovalPage />} />
            <Route path={ROUTES.LEAVE} element={<Navigate to={ROUTES.LEAVE_APPLY} replace />} />
            <Route path={ROUTES.LEAVE_APPLY} element={<ApplyLeavePage />} />
            <Route path={ROUTES.LEAVE_HISTORY} element={<LeaveHistoryPage />} />
            <Route path={ROUTES.LEAVE_APPROVAL} element={<LeaveApprovalPage />} />
            <Route path={ROUTES.NOTIFICATIONS} element={<NotificationCenterPage />} />
            <Route path={ROUTES.NOTIFICATION_PREFERENCES} element={<NotificationPreferencesPage />} />
            <Route path={ROUTES.REPORTS} element={<Navigate to={ROUTES.REPORTS_ATTENDANCE} replace />} />
            <Route path={ROUTES.REPORTS_ATTENDANCE} element={<AttendanceReportPage />} />
            <Route path={ROUTES.REPORTS_LEAVE} element={<LeaveReportPage />} />
            <Route path={ROUTES.REPORTS_ANALYTICS} element={<WorkforceAnalyticsPage />} />
            <Route path={ROUTES.USER_MANAGEMENT} element={<Navigate to={ROUTES.USERS} replace />} />
            <Route path={ROUTES.USERS} element={<UsersPage />} />
            <Route path={ROUTES.ROLES} element={<RolesPage />} />
            <Route path={ROUTES.PERMISSIONS} element={<PermissionsPage />} />
            <Route path={ROUTES.SETTINGS} element={<Navigate to={ROUTES.SETTINGS_PROFILE} replace />} />
            <Route path={ROUTES.SETTINGS_PROFILE} element={<ProfileSettingsPage />} />
            <Route path={ROUTES.SETTINGS_NOTIFICATIONS} element={<SettingsNotificationPreferencesPage />} />
            <Route path={ROUTES.SETTINGS_SYSTEM} element={<SystemSettingsPage />} />
            <Route path={ROUTES.SUCCESS} element={<SuccessPage />} />
            <Route path={ROUTES.SHIFT_CALENDAR} element={<ShiftCalendarPage />} />
            <Route path={ROUTES.SHIFT_ASSIGNMENT} element={<ShiftAssignmentPage />} />
            <Route path="/shift/*" element={<Navigate to={ROUTES.SHIFT_CALENDAR} replace />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
