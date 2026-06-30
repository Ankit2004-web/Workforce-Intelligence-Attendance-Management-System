export const ALL_ROLES_FILTER = 'All Roles';
export const ALL_STATUSES_FILTER = 'All Statuses';

export const SYSTEM_ROLES = [
  {
    id: 'employee',
    nameKey: 'enum.role.employee',
    description: 'Standard workforce user with self-service access to attendance, leave, and personal dashboard.',
    userCount: 98,
    isSystem: true,
    color: '#64748b',
  },
  {
    id: 'manager',
    nameKey: 'enum.role.manager',
    description: 'Team lead with approval rights for attendance and leave within assigned teams.',
    userCount: 24,
    isSystem: true,
    color: '#1F6FEB',
  },
  {
    id: 'hr',
    nameKey: 'enum.role.hr',
    description: 'Human resources administrator with employee records and policy management access.',
    userCount: 8,
    isSystem: true,
    color: '#0E9F6E',
  },
  {
    id: 'admin',
    nameKey: 'enum.role.admin',
    description: 'System administrator with configuration, reporting, and user management capabilities.',
    userCount: 5,
    isSystem: true,
    color: '#7C3AED',
  },
];

export const RBAC_MODULES = [
  { id: 'dashboard', nameKey: 'nav.dashboard' },
  { id: 'employees', nameKey: 'nav.employees' },
  { id: 'attendance', nameKey: 'nav.attendance' },
  { id: 'leave', nameKey: 'nav.leave' },
  { id: 'notifications', nameKey: 'nav.notifications' },
  { id: 'reports', nameKey: 'nav.reports' },
  { id: 'users', nameKey: 'userMgmt.usersTitle' },
  { id: 'settings', nameKey: 'nav.settings' },
];

export const PERMISSION_ACTIONS = [
  { id: 'create', labelKey: 'enum.permission.create' },
  { id: 'read', labelKey: 'enum.permission.read' },
  { id: 'update', labelKey: 'enum.permission.update' },
  { id: 'delete', labelKey: 'enum.permission.delete' },
  { id: 'approve', labelKey: 'enum.permission.approve' },
  { id: 'export', labelKey: 'enum.permission.export' },
];

const full = { create: true, read: true, update: true, delete: true, approve: true, export: true };
const readOnly = { create: false, read: true, update: false, delete: false, approve: false, export: false };
const readExport = { create: false, read: true, update: false, delete: false, approve: false, export: true };
const mgrAttendance = { create: true, read: true, update: true, delete: false, approve: true, export: true };
const mgrLeave = { create: true, read: true, update: true, delete: false, approve: true, export: false };
const hrEmployees = { create: true, read: true, update: true, delete: false, approve: false, export: true };

function buildMatrix() {
  const matrix = {};
  SYSTEM_ROLES.forEach((role) => {
    matrix[role.id] = {};
    RBAC_MODULES.forEach((mod) => {
      matrix[role.id][mod.id] = { create: false, read: false, update: false, delete: false, approve: false, export: false };
    });
  });

  // Employee
  matrix.employee.dashboard = readOnly;
  matrix.employee.attendance = { ...readOnly, create: true, update: true };
  matrix.employee.leave = { ...readOnly, create: true, update: true };
  matrix.employee.notifications = readOnly;
  matrix.employee.settings = { ...readOnly, update: true };

  // Manager
  matrix.manager.dashboard = readExport;
  matrix.manager.employees = readOnly;
  matrix.manager.attendance = mgrAttendance;
  matrix.manager.leave = mgrLeave;
  matrix.manager.notifications = readOnly;
  matrix.manager.reports = readExport;
  matrix.manager.settings = { ...readOnly, update: true };

  // HR
  matrix.hr.dashboard = readExport;
  matrix.hr.employees = hrEmployees;
  matrix.hr.attendance = mgrAttendance;
  matrix.hr.leave = { ...mgrLeave, delete: true };
  matrix.hr.notifications = readOnly;
  matrix.hr.reports = readExport;
  matrix.hr.settings = readOnly;

  // Admin
  RBAC_MODULES.forEach((mod) => {
    if (mod.id !== 'users') matrix.admin[mod.id] = { ...full, delete: mod.id === 'settings' ? false : true };
  });
  matrix.admin.users = { create: true, read: true, update: true, delete: false, approve: true, export: true };

  return matrix;
}

export const DEFAULT_PERMISSION_MATRIX = buildMatrix();

export const MOCK_USERS = [
  {
    id: 'usr-001',
    name: 'Ankit Biswas',
    username: 'ankit.biswas',
    email: 'Ankit.Biswas@nmrk.com',
    role: 'Admin',
    roleId: 'admin',
    status: 'active',
    lastLogin: '2026-06-02T09:15:00',
    department: 'IT',
    phone: '+91 98765 43200',
    createdAt: '2024-01-15',
    activityLog: [
      { action: 'Signed in', timestamp: '2026-06-02T09:15:00', ip: '192.168.1.10' },
      { action: 'Updated user role', timestamp: '2026-06-01T14:30:00', ip: '192.168.1.10' },
      { action: 'Exported attendance report', timestamp: '2026-05-30T11:00:00', ip: '192.168.1.10' },
    ],
  },
  {
    id: 'usr-002',
    name: 'Neha Gupta',
    username: 'ngupta',
    email: 'neha.gupta@nmrk.com',
    role: 'Manager',
    roleId: 'manager',
    status: 'active',
    lastLogin: '2026-06-02T08:42:00',
    department: 'Engineering',
    phone: '+91 98765 43211',
    createdAt: '2024-03-20',
    activityLog: [
      { action: 'Approved leave request', timestamp: '2026-06-02T08:42:00', ip: '10.0.0.45' },
      { action: 'Signed in', timestamp: '2026-06-02T08:30:00', ip: '10.0.0.45' },
    ],
  },
  {
    id: 'usr-003',
    name: 'Rahul Mehta',
    username: 'rmehta',
    email: 'rahul.mehta@nmrk.com',
    role: 'Employee',
    roleId: 'employee',
    status: 'active',
    lastLogin: '2026-06-01T17:55:00',
    department: 'Engineering',
    phone: '+91 98765 43212',
    createdAt: '2024-06-01',
    activityLog: [
      { action: 'Checked out', timestamp: '2026-06-01T17:55:00', ip: '10.0.0.52' },
      { action: 'Applied for leave', timestamp: '2026-06-01T10:20:00', ip: '10.0.0.52' },
    ],
  },
  {
    id: 'usr-004',
    name: 'Sneha Reddy',
    username: 'sreddy',
    email: 'sneha.reddy@nmrk.com',
    role: 'HR',
    roleId: 'hr',
    status: 'active',
    lastLogin: '2026-06-02T07:30:00',
    department: 'Human Resources',
    phone: '+91 98765 43213',
    createdAt: '2023-11-10',
    activityLog: [
      { action: 'Updated employee record', timestamp: '2026-06-02T07:30:00', ip: '192.168.2.5' },
    ],
  },
  {
    id: 'usr-005',
    name: 'Vikram Singh',
    username: 'vsingh',
    email: 'vikram.singh@nmrk.com',
    role: 'Manager',
    roleId: 'manager',
    status: 'inactive',
    lastLogin: '2026-05-15T16:00:00',
    department: 'Marketing',
    phone: '+91 98765 43214',
    createdAt: '2024-02-14',
    activityLog: [
      { action: 'Account deactivated', timestamp: '2026-05-20T09:00:00', ip: 'System' },
    ],
  },
  {
    id: 'usr-006',
    name: 'Kavita Nair',
    username: 'knair',
    email: 'kavita.nair@nmrk.com',
    role: 'Employee',
    roleId: 'employee',
    status: 'locked',
    lastLogin: '2026-05-28T08:00:00',
    department: 'HR',
    phone: '+91 98765 43215',
    createdAt: '2025-01-08',
    activityLog: [
      { action: 'Account locked — failed login attempts', timestamp: '2026-05-28T08:05:00', ip: '203.0.113.42' },
    ],
  },
  {
    id: 'usr-007',
    name: 'Deepak Iyer',
    username: 'diyer',
    email: 'deepak.iyer@nmrk.com',
    role: 'Admin',
    roleId: 'admin',
    status: 'active',
    lastLogin: '2026-06-02T06:00:00',
    department: 'IT',
    phone: '+91 98765 43216',
    createdAt: '2023-01-01',
    activityLog: [
      { action: 'Modified RBAC permissions', timestamp: '2026-06-02T06:00:00', ip: '192.168.1.1' },
      { action: 'Signed in', timestamp: '2026-06-02T06:00:00', ip: '192.168.1.1' },
    ],
  },
  {
    id: 'usr-008',
    name: 'Meera Patel',
    username: 'mpatel',
    email: 'meera.patel@nmrk.com',
    role: 'Employee',
    roleId: 'employee',
    status: 'active',
    lastLogin: '2026-06-01T09:10:00',
    department: 'Finance',
    phone: '+91 98765 43217',
    createdAt: '2024-08-22',
    activityLog: [
      { action: 'Signed in', timestamp: '2026-06-01T09:10:00', ip: '10.0.1.20' },
    ],
  },
  {
    id: 'usr-009',
    name: 'Priya Sharma',
    username: 'psharma',
    email: 'priya.sharma@nmrk.com',
    role: 'HR',
    roleId: 'hr',
    status: 'active',
    lastLogin: '2026-05-31T14:22:00',
    department: 'Human Resources',
    phone: '+91 98765 43218',
    createdAt: '2024-04-05',
    activityLog: [
      { action: 'Processed leave approval', timestamp: '2026-05-31T14:22:00', ip: '192.168.2.8' },
    ],
  },
  {
    id: 'usr-010',
    name: 'Sanjay Rao',
    username: 'srao',
    email: 'sanjay.rao@nmrk.com',
    role: 'Admin',
    roleId: 'admin',
    status: 'active',
    lastLogin: '2026-06-01T11:45:00',
    department: 'Operations',
    phone: '+91 98765 43219',
    createdAt: '2024-07-18',
    activityLog: [
      { action: 'Generated workforce report', timestamp: '2026-06-01T11:45:00', ip: '10.0.2.15' },
    ],
  },
];

export const ROLE_FILTER_OPTIONS = [
  { value: ALL_ROLES_FILTER, labelKey: 'filter.allRoles' },
  ...SYSTEM_ROLES.map((r) => ({ value: r.id, labelKey: r.nameKey })),
];

export const STATUS_FILTER_OPTIONS = [
  { value: ALL_STATUSES_FILTER, labelKey: 'filter.allStatuses' },
  { value: 'Active', labelKey: 'enum.status.active' },
  { value: 'Inactive', labelKey: 'enum.status.inactive' },
  { value: 'Locked', labelKey: 'enum.status.locked' },
];

export const ACCESS_LEVELS = {
  none: { labelKey: 'enum.access.none', color: '#e2e8f0', text: '#94a3b8' },
  read: { labelKey: 'enum.access.read', color: '#dbeafe', text: '#1e40af' },
  partial: { labelKey: 'enum.access.partial', color: '#fef3c7', text: '#b45309' },
  full: { labelKey: 'enum.access.full', color: '#d1fae5', text: '#065f46' },
};

export function formatLastLogin(timestamp, t) {
  if (!timestamp) {
    return t ? t('userMgmt.lastLoginNever') : 'userMgmt.lastLoginNever';
  }
  const date = new Date(timestamp);
  const now = new Date('2026-06-02T12:00:00');
  const diffMs = now - date;
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffHours < 1) {
    return t ? t('userMgmt.lastLoginJustNow') : 'userMgmt.lastLoginJustNow';
  }
  if (diffHours < 24) {
    return t ? t('userMgmt.lastLoginHoursAgo', { hours: diffHours }) : `${diffHours}h ago`;
  }
  if (diffDays < 7) {
    return t ? t('userMgmt.lastLoginDaysAgo', { days: diffDays }) : `${diffDays}d ago`;
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function filterUsers(users, { search, role, status }) {
  return users.filter((u) => {
    if (search) {
      const q = search.toLowerCase();
      const haystack = `${u.name} ${u.username} ${u.email} ${u.role}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (role && role !== ALL_ROLES_FILTER && u.roleId !== role && u.role !== role) return false;
    if (status && status !== ALL_STATUSES_FILTER && u.status !== status.toLowerCase()) return false;
    return true;
  });
}

export function getUsersByRole(roleId) {
  return MOCK_USERS.filter((u) => u.roleId === roleId);
}

export function getRolePermissions(roleId, matrix) {
  const perms = matrix[roleId];
  if (!perms) return [];
  return RBAC_MODULES.filter((mod) => {
    const modPerms = perms[mod.id];
    return modPerms && Object.values(modPerms).some(Boolean);
  }).map((mod) => {
    const modPerms = perms[mod.id];
    const granted = PERMISSION_ACTIONS.filter((a) => modPerms[a.id]).map((a) => a.labelKey);
    return { moduleKey: mod.nameKey, permissions: granted };
  });
}

export function getModuleAccessLevel(roleId, moduleId, matrix) {
  const perms = matrix[roleId]?.[moduleId];
  if (!perms) return 'none';
  const count = Object.values(perms).filter(Boolean).length;
  if (count === 0) return 'none';
  if (count >= 5) return 'full';
  if (count >= 2) return 'partial';
  return 'read';
}

export function getPermissionsSummary(roleId, matrix) {
  const perms = matrix[roleId];
  if (!perms) return { modules: 0, actions: 0 };
  let modules = 0;
  let actions = 0;
  Object.values(perms).forEach((modPerms) => {
    const granted = Object.values(modPerms).filter(Boolean).length;
    if (granted > 0) {
      modules += 1;
      actions += granted;
    }
  });
  return { modules, actions };
}

export function cloneMatrix(matrix) {
  const cloned = {};
  Object.keys(matrix).forEach((roleId) => {
    cloned[roleId] = {};
    Object.keys(matrix[roleId]).forEach((modId) => {
      cloned[roleId][modId] = { ...matrix[roleId][modId] };
    });
  });
  return cloned;
}
