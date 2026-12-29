import { ROUTES } from '../routes/routeConfig';
import { getAuthSession } from '../services/authSession';
import { hasPermission } from '../hooks/usePermissions';

export const NAV_MODULES = {  DASHBOARD: 'dashboard',
  EMPLOYEES: 'employees',
  ATTENDANCE: 'attendance',
  LEAVE: 'leave',
  SHIFTS: 'shifts',
  NOTIFICATIONS: 'notifications',
  REPORTS: 'reports',
  ADMINISTRATION: 'administration',
  SETTINGS: 'settings',
};

/** Sidebar modules visible per role. */
export const ROLE_NAV_MODULES = {
  employee: [
    NAV_MODULES.DASHBOARD,
    NAV_MODULES.EMPLOYEES,
    NAV_MODULES.ATTENDANCE,
    NAV_MODULES.LEAVE,
    NAV_MODULES.SHIFTS,
    NAV_MODULES.NOTIFICATIONS,
    NAV_MODULES.SETTINGS,
  ],
  manager: [
    NAV_MODULES.DASHBOARD,
    NAV_MODULES.EMPLOYEES,
    NAV_MODULES.ATTENDANCE,
    NAV_MODULES.LEAVE,
    NAV_MODULES.SHIFTS,
    NAV_MODULES.NOTIFICATIONS,
    NAV_MODULES.REPORTS,
    NAV_MODULES.SETTINGS,
  ],
  hr: [
    NAV_MODULES.DASHBOARD,
    NAV_MODULES.EMPLOYEES,
    NAV_MODULES.ATTENDANCE,
    NAV_MODULES.LEAVE,
    NAV_MODULES.SHIFTS,
    NAV_MODULES.NOTIFICATIONS,
    NAV_MODULES.REPORTS,
    NAV_MODULES.SETTINGS,
  ],
  admin: Object.values(NAV_MODULES),
};

export const ROLE_DASHBOARD_ROUTES = {
  employee: ROUTES.DASHBOARD_EMPLOYEE,
  manager: ROUTES.DASHBOARD_MANAGER,
  hr: ROUTES.DASHBOARD_HR,
  admin: ROUTES.DASHBOARD_ADMIN,
};

export function getCurrentRoleCode() {
  return getAuthSession()?.user?.roleCode?.toLowerCase() ?? null;
}

export function isAdminRole(roleCode = getCurrentRoleCode()) {
  return roleCode === 'admin';
}

export function getDashboardRouteForRole(roleCode = getCurrentRoleCode()) {
  return ROLE_DASHBOARD_ROUTES[roleCode] ?? ROUTES.DASHBOARD_EMPLOYEE;
}

export function canAccessNavModule(moduleId, roleCode = getCurrentRoleCode()) {
  if (moduleId === NAV_MODULES.ADMINISTRATION) {
    return roleCode === 'admin' || roleCode === 'hr' || roleCode === 'manager';
  }

  const allowed = ROLE_NAV_MODULES[roleCode] ?? ROLE_NAV_MODULES.employee;
  if (!allowed.includes(moduleId)) {
    return false;
  }

  const permissionMap = {
    [NAV_MODULES.DASHBOARD]: ['dashboard', 'read'],
    [NAV_MODULES.EMPLOYEES]: ['employees', 'read'],
    [NAV_MODULES.ATTENDANCE]: ['attendance', 'read'],
    [NAV_MODULES.LEAVE]: ['leave', 'read'],
    [NAV_MODULES.SHIFTS]: ['attendance', 'read'],
    [NAV_MODULES.NOTIFICATIONS]: ['notifications', 'read'],
    [NAV_MODULES.REPORTS]: ['reports', 'read'],
    [NAV_MODULES.ADMINISTRATION]: ['users', 'read'],
    [NAV_MODULES.SETTINGS]: ['settings', 'read'],
  };

  const check = permissionMap[moduleId];
  if (check && !hasPermission(check[0], check[1])) {
    return false;
  }

  return true;
}
function matchesPattern(pathname, pattern) {
  return pattern.test(pathname);
}

const ADMIN_ROUTE_PATTERNS = [
  /^\/roles(\/.*)?$/,
  /^\/permissions(\/.*)?$/,
];

const EMPLOYEE_ROUTE_PATTERNS = [
  /^\/dashboard\/employee$/,
  /^\/dashboard$/,
  /^\/employees$/,
  /^\/employees\/[^/]+$/,
  /^\/attendance$/,
  /^\/attendance\/history$/,
  /^\/leave\/apply$/,
  /^\/leave\/history$/,
  /^\/leave$/,
  /^\/shift\/calendar$/,
  /^\/notifications$/,
  /^\/notifications\/preferences$/,
  /^\/settings(\/.*)?$/,
  /^\/success$/,
];

const EMPLOYEE_BLOCKED_PATTERNS = [
  /^\/employees\/add$/,
  /^\/employees\/edit\//,
  /^\/leave\/approval$/,
  /^\/attendance\/approval$/,
  /^\/settings\/notifications$/,
  /^\/settings\/system$/,
  /^\/reports(\/.*)?$/,
  /^\/shift\/assignment$/,
  /^\/shift\/assignment\//,
];

const DASHBOARD_ROUTE_PATTERN = /^\/dashboard(\/(employee|manager|hr|admin))?$/;

function isDashboardPath(pathname) {
  return DASHBOARD_ROUTE_PATTERN.test(pathname);
}

function canAccessDashboardPath(pathname, roleCode = getCurrentRoleCode()) {
  if (pathname === ROUTES.DASHBOARD || pathname === '/dashboard') {
    return true;
  }

  return pathname === getDashboardRouteForRole(roleCode);
}

/** Whether the signed-in role may open this URL. */
export function canAccessPath(pathname, roleCode = getCurrentRoleCode()) {
  if (!isAdminRole(roleCode) && ADMIN_ROUTE_PATTERNS.some((pattern) => matchesPattern(pathname, pattern))) {
    return false;
  }

  if (isDashboardPath(pathname) && !canAccessDashboardPath(pathname, roleCode)) {
    return false;
  }

  if (roleCode === 'employee') {
    if (EMPLOYEE_BLOCKED_PATTERNS.some((pattern) => matchesPattern(pathname, pattern))) {
      return false;
    }

    return EMPLOYEE_ROUTE_PATTERNS.some((pattern) => matchesPattern(pathname, pattern));
  }

  return true;
}

export function canUseTopNavFeature(feature, roleCode = getCurrentRoleCode()) {
  if (roleCode === 'employee') {
    return feature === 'profile';
  }

  return true;
}
