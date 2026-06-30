import { getAuthSession } from './mockAuth';

export const USER_LEAVE_STORAGE_KEY = 'wfm_user_leave_history';
export const LEAVE_UPDATED_EVENT = 'wfm:leave-updated';

export const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave'];

export const LEAVE_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Escalated'];

export const MOCK_LEAVE_BALANCE = {
  casual: { label: 'Casual Leave', available: 8, used: 4, total: 12, color: 'primary' },
  sick: { label: 'Sick Leave', available: 6, used: 2, total: 8, color: 'success' },
  earned: { label: 'Earned Leave', available: 12, used: 8, total: 20, color: 'accent' },
};

export const MOCK_TOTAL_AVAILABLE = 26;

export const LEAVE_TYPE_BALANCE_KEY = {
  'Casual Leave': 'casual',
  'Sick Leave': 'sick',
  'Earned Leave': 'earned',
};

/** Portal username (admin, hr, manager, employee) — leave is scoped per user, any role. */
export const MOCK_LEAVE_HISTORY = [
  {
    id: 'LR-2026-DEMO',
    username: 'employee',
    leaveType: 'Earned Leave',
    fromDate: '2026-08-01',
    toDate: '2026-08-05',
    days: 5,
    status: 'Approved',
    appliedDate: '2026-07-15',
    reason: 'Planned vacation (attendance disabled during this period)',
  },
  {
    id: 'LR-2026-ACTIVE',
    username: 'employee',
    leaveType: 'Casual Leave',
    fromDate: '2026-06-01',
    toDate: '2026-06-05',
    days: 5,
    status: 'Approved',
    appliedDate: '2026-05-25',
    reason: 'Family commitment — attendance disabled during approved leave',
  },
  {
    id: 'LR-2026-ADMIN',
    username: 'admin',
    leaveType: 'Earned Leave',
    fromDate: '2026-06-01',
    toDate: '2026-06-03',
    days: 3,
    status: 'Approved',
    appliedDate: '2026-05-20',
    reason: 'Personal leave — attendance sidebar disabled for admin demo',
  },
  {
    id: 'LR-2026-HR',
    username: 'hr',
    leaveType: 'Sick Leave',
    fromDate: '2026-06-02',
    toDate: '2026-06-02',
    days: 1,
    status: 'Approved',
    appliedDate: '2026-06-01',
    reason: 'Medical rest day',
  },
  {
    id: 'LR-2026-MGR',
    username: 'manager',
    leaveType: 'Casual Leave',
    fromDate: '2026-06-01',
    toDate: '2026-06-04',
    days: 4,
    status: 'Approved',
    appliedDate: '2026-05-22',
    reason: 'Family event',
  },
  {
    id: 'LR-2026-001',
    username: 'employee',
    leaveType: 'Casual Leave',
    fromDate: '2026-05-10',
    toDate: '2026-05-12',
    days: 3,
    status: 'Approved',
    appliedDate: '2026-05-01',
    reason: 'Family event out of town',
  },
  {
    id: 'LR-2026-002',
    username: 'employee',
    leaveType: 'Sick Leave',
    fromDate: '2026-04-22',
    toDate: '2026-04-23',
    days: 2,
    status: 'Approved',
    appliedDate: '2026-04-21',
    reason: 'Medical appointment and recovery',
  },
  {
    id: 'LR-2026-003',
    username: 'employee',
    leaveType: 'Earned Leave',
    fromDate: '2026-06-15',
    toDate: '2026-06-20',
    days: 4,
    status: 'Pending',
    appliedDate: '2026-05-28',
    reason: 'Summer vacation with family',
  },
  {
    id: 'LR-2026-004',
    username: 'employee',
    leaveType: 'Casual Leave',
    fromDate: '2026-03-05',
    toDate: '2026-03-05',
    days: 1,
    status: 'Rejected',
    appliedDate: '2026-03-01',
    reason: 'Personal errand',
    rejectReason: 'Insufficient team coverage on requested date',
  },
  {
    id: 'LR-2026-005',
    username: 'employee',
    leaveType: 'Earned Leave',
    fromDate: '2026-02-14',
    toDate: '2026-02-16',
    days: 3,
    status: 'Cancelled',
    appliedDate: '2026-02-01',
    reason: 'Long weekend trip — cancelled due to project deadline',
  },
  {
    id: 'LR-2026-006',
    username: 'employee',
    leaveType: 'Sick Leave',
    fromDate: '2026-01-08',
    toDate: '2026-01-09',
    days: 2,
    status: 'Approved',
    appliedDate: '2026-01-07',
    reason: 'Flu symptoms',
  },
  {
    id: 'LR-2026-007',
    username: 'employee',
    leaveType: 'Casual Leave',
    fromDate: '2026-07-04',
    toDate: '2026-07-04',
    days: 1,
    status: 'Pending',
    appliedDate: '2026-06-01',
    reason: 'Holiday observance',
  },
  {
    id: 'LR-2026-008',
    username: 'employee',
    leaveType: 'Earned Leave',
    fromDate: '2025-12-23',
    toDate: '2025-12-27',
    days: 5,
    status: 'Approved',
    appliedDate: '2025-12-01',
    reason: 'Year-end holiday break',
  },
];

export const MOCK_APPROVAL_REQUESTS = [
  {
    id: 'LR-APR-001',
    employeeName: 'Rahul Mehta',
    employeeCode: 'EMP-1002',
    department: 'Engineering',
    leaveType: 'Earned Leave',
    fromDate: '2026-06-10',
    toDate: '2026-06-14',
    days: 5,
    reason: 'Family vacation — pre-planned and discussed with team lead.',
    status: 'Pending',
    appliedDate: '2026-05-25',
    balanceContext: { available: 10, requested: 5, remaining: 5 },
  },
  {
    id: 'LR-APR-002',
    employeeName: 'Sneha Reddy',
    employeeCode: 'EMP-1003',
    department: 'Sales',
    leaveType: 'Sick Leave',
    fromDate: '2026-06-05',
    toDate: '2026-06-06',
    days: 2,
    reason: 'Doctor recommended rest following minor procedure.',
    status: 'Pending',
    appliedDate: '2026-06-03',
    balanceContext: { available: 6, requested: 2, remaining: 4 },
  },
  {
    id: 'LR-APR-003',
    employeeName: 'Vikram Singh',
    employeeCode: 'EMP-1004',
    department: 'Marketing',
    leaveType: 'Casual Leave',
    fromDate: '2026-06-08',
    toDate: '2026-06-08',
    days: 1,
    reason: 'Personal matter requiring half-day absence.',
    status: 'Pending',
    appliedDate: '2026-06-02',
    balanceContext: { available: 3, requested: 1, remaining: 2 },
  },
  {
    id: 'LR-APR-004',
    employeeName: 'Karan Joshi',
    employeeCode: 'EMP-1012',
    department: 'Operations',
    leaveType: 'Earned Leave',
    fromDate: '2026-05-20',
    toDate: '2026-05-22',
    days: 3,
    reason: 'Attending professional certification exam.',
    status: 'Approved',
    appliedDate: '2026-05-10',
    balanceContext: { available: 8, requested: 3, remaining: 5 },
  },
  {
    id: 'LR-APR-005',
    employeeName: 'Meera Patel',
    employeeCode: 'EMP-1007',
    department: 'Finance',
    leaveType: 'Casual Leave',
    fromDate: '2026-05-15',
    toDate: '2026-05-16',
    days: 2,
    reason: 'Moving to new residence — needs 2 days off.',
    status: 'Escalated',
    appliedDate: '2026-05-05',
    balanceContext: { available: 4, requested: 2, remaining: 2 },
    escalationComment: 'Escalated to HR — exceeds manager approval limit for consecutive casual leave.',
  },
];

export function getStatusVariant(status) {
  const map = {
    Pending: 'pending',
    Approved: 'approved',
    Rejected: 'rejected',
    Cancelled: 'cancelled',
    Escalated: 'escalated',
  };
  return map[status] || 'neutral';
}

export function calculateLeaveDays(fromDate, toDate) {
  if (!fromDate || !toDate) return 0;
  const from = new Date(fromDate);
  const to = new Date(toDate);
  if (to < from) return 0;
  const diff = Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1;
  return diff;
}

export function getCurrentUsername() {
  return getAuthSession()?.user?.username?.toLowerCase() ?? 'employee';
}

function getStoredUserLeaves(username = getCurrentUsername()) {
  try {
    const stored = localStorage.getItem(USER_LEAVE_STORAGE_KEY);
    if (!stored) return [];
    const all = JSON.parse(stored);
    return Array.isArray(all[username]) ? all[username] : [];
  } catch {
    return [];
  }
}

/** Leave records for the signed-in user (any role: employee, admin, hr, manager). */
export function getUserLeaveRecords(username = getCurrentUsername()) {
  const normalized = username.toLowerCase();
  const mockRecords = MOCK_LEAVE_HISTORY.filter(
    (record) => record.username?.toLowerCase() === normalized,
  );
  return [...mockRecords, ...getStoredUserLeaves(normalized)];
}

export function hasOverlappingLeave(
  fromDate,
  toDate,
  existingRecords = getUserLeaveRecords(),
) {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  return existingRecords.some((record) => {
    if (record.status === 'Rejected' || record.status === 'Cancelled') return false;
    const rFrom = new Date(record.fromDate);
    const rTo = new Date(record.toDate);
    return from <= rTo && to >= rFrom;
  });
}

export function getAvailableBalance(leaveType) {
  const key = LEAVE_TYPE_BALANCE_KEY[leaveType];
  return key ? MOCK_LEAVE_BALANCE[key].available : 0;
}

function toDateKey(dateInput) {
  if (typeof dateInput === 'string') {
    return dateInput.slice(0, 10);
  }

  const year = dateInput.getFullYear();
  const month = String(dateInput.getMonth() + 1).padStart(2, '0');
  const day = String(dateInput.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** True when the signed-in user has approved leave covering the given date (any role). */
export function hasApprovedLeaveOnDate(dateInput = new Date(), username = getCurrentUsername()) {
  const date = toDateKey(dateInput);

  return getUserLeaveRecords(username).some(
    (leave) =>
      leave.status === 'Approved'
      && leave.fromDate <= date
      && leave.toDate >= date,
  );
}

export function isAttendanceDisabledForCurrentUser(dateInput = new Date()) {
  return hasApprovedLeaveOnDate(dateInput);
}
