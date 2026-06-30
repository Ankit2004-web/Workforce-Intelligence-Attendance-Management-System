import { fetchEmployees } from './employeeService';
import { fetchUsers } from './userService';
import { fetchRoles } from './roleService';
import { fetchMyNotifications } from './notificationService';
import { fetchShifts } from './shiftService';
import { fetchDepartments, fetchLocations, fetchLeaveTypes } from './lookupService';
import { fetchPendingLeaveRequests } from './leaveService';
import { getSearchablePages, SEARCH_TYPE_LABEL_KEYS, SEARCH_TYPE_LABELS } from './globalSearchIndex';
import { ROUTES } from '../routes/routeConfig';
import { NAV_MODULES, canAccessNavModule, canAccessPath, isAdminRole } from '../config/roleAccess';

const TYPE_PRIORITY = {
  employee: 6,
  user: 5,
  page: 4,
  role: 3,
  leave: 3,
  notification: 2,
  department: 2,
  location: 2,
  leaveType: 2,
  shift: 2,
};

const MIN_SCORE = 40;
const CACHE_TTL_MS = 5 * 60 * 1000;

let referenceCache = null;
let referenceCacheKey = '';

function normalize(value) {
  return String(value ?? '').trim().toLowerCase();
}

function scoreText(text, query) {
  const t = normalize(text);
  const q = normalize(query);
  if (!t || !q) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 85;

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((token) => t.includes(token))) return 78;
  if (t.includes(q)) return 60;

  const words = t.split(/\s+/);
  if (tokens.some((token) => words.some((word) => word.startsWith(token)))) return 48;
  if (tokens.some((token) => t.includes(token))) return 42;

  return 0;
}

function scoreResult(result, query) {
  const fields = result.searchFields ?? [result.title, result.subtitle];
  let score = Math.max(...fields.map((field) => scoreText(field, query)), 0);
  if (result.exactBoost && normalize(result.exactBoost) === normalize(query)) {
    score += 25;
  }
  return score;
}

function pickBestMatch(results, query) {
  const ranked = results
    .map((result) => ({ ...result, score: scoreResult(result, query) }))
    .filter((result) => result.score >= MIN_SCORE)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (TYPE_PRIORITY[b.type] ?? 0) - (TYPE_PRIORITY[a.type] ?? 0);
    });

  return ranked[0] ?? null;
}

async function loadReferenceData(options) {
  const cacheKey = JSON.stringify({
    includeUsers: options.includeUsers,
    includeAdmin: options.includeAdmin,
    includeNotifications: options.includeNotifications,
    includeLeaveApproval: options.includeLeaveApproval,
  });

  if (referenceCache && referenceCacheKey === cacheKey && Date.now() - referenceCache.loadedAt < CACHE_TTL_MS) {
    return referenceCache.data;
  }

  const tasks = [
    fetchDepartments().catch(() => []),
    fetchLocations().catch(() => []),
    fetchLeaveTypes().catch(() => []),
  ];

  if (options.includeAdmin) {
    tasks.push(fetchRoles().catch(() => []));
    tasks.push(fetchShifts().catch(() => []));
  } else {
    tasks.push(Promise.resolve([]));
    tasks.push(Promise.resolve([]));
  }

  if (options.includeNotifications) {
    tasks.push(fetchMyNotifications().catch(() => []));
  } else {
    tasks.push(Promise.resolve([]));
  }

  if (options.includeLeaveApproval) {
    tasks.push(fetchPendingLeaveRequests().catch(() => []));
  } else {
    tasks.push(Promise.resolve([]));
  }

  const [departments, locations, leaveTypes, roles, shifts, notifications, leaveRequests] = await Promise.all(tasks);

  referenceCacheKey = cacheKey;
  referenceCache = {
    loadedAt: Date.now(),
    data: { departments, locations, leaveTypes, roles, shifts, notifications, leaveRequests },
  };

  return referenceCache.data;
}

function mapEmployeeResults(items) {
  return items.map((employee) => ({
    type: 'employee',
    id: `employee-${employee.id}`,
    title: employee.name,
    subtitle: `${employee.employeeCode} · ${employee.department} · ${employee.email}`,
    path: `${ROUTES.EMPLOYEES}/${employee.publicId ?? employee.id}`,
    exactBoost: employee.employeeCode,
    searchFields: [
      employee.name,
      employee.email,
      employee.employeeCode,
      employee.department,
      employee.manager,
      employee.jobTitle,
      employee.phone,
    ],
  }));
}

function mapUserResults(items) {
  return items.map((user) => ({
    type: 'user',
    id: `user-${user.id}`,
    title: user.name,
    subtitle: `${user.username} · ${user.role} · ${user.email}`,
    path: `${ROUTES.USERS}?q=${encodeURIComponent(user.name)}`,
    exactBoost: user.username,
    searchFields: [user.name, user.username, user.email, user.role],
  }));
}

function mapReferenceResults(reference, options) {
  const results = [];

  for (const dept of reference.departments ?? []) {
    const name = dept.departmentName ?? dept.name ?? '';
    results.push({
      type: 'department',
      id: `department-${dept.publicId ?? dept.departmentId ?? name}`,
      title: name,
      subtitle: 'Department',
      path: `${ROUTES.EMPLOYEES}?q=${encodeURIComponent(name)}`,
      searchFields: [name, dept.departmentCode, dept.description],
    });
  }

  for (const location of reference.locations ?? []) {
    const name = location.locationName ?? location.name ?? '';
    results.push({
      type: 'location',
      id: `location-${location.publicId ?? location.locationId ?? name}`,
      title: name,
      subtitle: 'Office location',
      path: `${ROUTES.EMPLOYEES}?q=${encodeURIComponent(name)}`,
      searchFields: [name, location.city, location.country],
    });
  }

  for (const leaveType of reference.leaveTypes ?? []) {
    const name = leaveType.leaveTypeName ?? leaveType.name ?? '';
    results.push({
      type: 'leaveType',
      id: `leave-type-${leaveType.leaveTypeId ?? leaveType.publicId ?? name}`,
      title: name,
      subtitle: 'Leave type',
      path: ROUTES.LEAVE_APPLY,
      searchFields: [name, leaveType.leaveTypeCode, leaveType.description],
    });
  }

  if (options.includeAdmin) {
    for (const role of reference.roles ?? []) {
      results.push({
        type: 'role',
        id: `role-${role.id}`,
        title: role.name,
        subtitle: role.description,
        path: ROUTES.ROLES,
        exactBoost: role.roleCode,
        searchFields: [role.name, role.roleCode, role.description],
      });
    }

    for (const shift of reference.shifts ?? []) {
      const name = shift.templateName ?? shift.name ?? shift.label ?? '';
      results.push({
        type: 'shift',
        id: `shift-${shift.publicId ?? shift.id ?? name}`,
        title: name,
        subtitle: 'Shift template',
        path: ROUTES.SHIFT_CALENDAR,
        exactBoost: shift.templateCode ?? shift.code,
        searchFields: [name, shift.templateCode, shift.code, shift.label],
      });
    }
  }

  if (options.includeNotifications) {
    for (const notification of reference.notifications ?? []) {
      results.push({
        type: 'notification',
        id: `notification-${notification.id}`,
        title: notification.title ?? notification.subject ?? 'Notification',
        subtitle: notification.message ?? notification.body ?? 'Alert',
        path: ROUTES.NOTIFICATIONS,
        searchFields: [
          notification.title,
          notification.subject,
          notification.message,
          notification.body,
          notification.type,
        ],
      });
    }
  }

  if (options.includeLeaveApproval) {
    for (const leave of reference.leaveRequests ?? []) {
      results.push({
        type: 'leave',
        id: `leave-${leave.publicId ?? leave.id}`,
        title: `${leave.employeeName} — ${leave.leaveType}`,
        subtitle: `${leave.fromDate} to ${leave.toDate} · ${leave.status}`,
        path: ROUTES.LEAVE_APPROVAL,
        searchFields: [
          leave.employeeName,
          leave.leaveType,
          leave.status,
          leave.reason,
          leave.fromDate,
          leave.toDate,
        ],
      });
    }
  }

  return results;
}

export async function searchGlobal(query, { roleCode, dashboardRoute }) {
  const term = query.trim();
  if (term.length < 2) {
    return { bestMatch: null };
  }

  const canAccessModule = (moduleId) => canAccessNavModule(moduleId, roleCode);
  const canAccessRoute = (path) => canAccessPath(path, roleCode);

  const options = {
    includeUsers: isAdminRole(roleCode),
    includeAdmin: isAdminRole(roleCode),
    includeNotifications: canAccessModule(NAV_MODULES.NOTIFICATIONS),
    includeLeaveApproval: canAccessModule(NAV_MODULES.LEAVE) && roleCode !== 'employee',
  };

  const pageResults = getSearchablePages({
    dashboardRoute,
    canAccessModule,
    canAccessPath: canAccessRoute,
    roleCode,
  });

  const requests = [
    fetchEmployees(1, 20, term).then((result) => mapEmployeeResults(result.items ?? [])),
    loadReferenceData(options).then((reference) => mapReferenceResults(reference, options)),
    Promise.resolve(pageResults),
  ];

  if (options.includeUsers) {
    requests.push(
      fetchUsers({ pageNumber: 1, pageSize: 20, search: term }).then((result) => mapUserResults(result.items ?? [])),
    );
  }

  const batches = await Promise.all(requests);
  const allResults = batches.flat();
  const bestMatch = pickBestMatch(allResults, term);

  if (bestMatch) {
    bestMatch.typeLabelKey = SEARCH_TYPE_LABEL_KEYS[bestMatch.type];
    bestMatch.typeLabel = SEARCH_TYPE_LABELS[bestMatch.type] ?? 'Result';
  }

  return { bestMatch };
}

export { SEARCH_TYPE_LABEL_KEYS, SEARCH_TYPE_LABELS };
