import { ROUTES } from '../routes/routeConfig';

export const NOTIFICATION_CATEGORIES = {
  ATTENDANCE: 'attendance',
  LEAVE: 'leave',
  SHIFT: 'shift',
  SYSTEM: 'system',
};

export const NOTIFICATION_CHANNELS = ['in-app', 'email', 'teams'];

export const NOTIFICATION_STATUSES = ['unread', 'read', 'archived'];

export const NOTIFICATION_TYPES = [
  'Check-In Reminder',
  'Missed Check-Out',
  'Late Arrival',
  'Leave Approved',
  'Leave Rejected',
  'Leave Pending',
  'Shift Assigned',
  'Shift Updated',
  'Password Changed',
  'Security Alert',
  'New Role Assigned',
];

export const CATEGORY_CONFIG = {
  attendance: { label: 'Attendance', color: '#1f6feb', icon: 'clock' },
  leave: { label: 'Leave', color: '#0e9f6e', icon: 'calendar' },
  shift: { label: 'Shift', color: '#7c3aed', icon: 'shift' },
  system: { label: 'System', color: '#f59e0b', icon: 'shield' },
};

export const CHANNEL_LABELS = {
  'in-app': 'In-App',
  email: 'Email',
  teams: 'Teams',
};

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif-001',
    title: 'Check-In Reminder',
    message: 'You have not checked in today. Please check in before 9:30 AM to avoid a late arrival flag.',
    module: 'Attendance',
    moduleRoute: ROUTES.ATTENDANCE,
    type: 'Check-In Reminder',
    category: 'attendance',
    channel: 'in-app',
    status: 'unread',
    timestamp: '2026-06-02T08:15:00',
  },
  {
    id: 'notif-002',
    title: 'Leave Approved',
    message: 'Your leave request for Jun 10–12, 2026 (Annual Leave) has been approved by Neha Gupta.',
    module: 'Leave',
    moduleRoute: ROUTES.LEAVE_HISTORY,
    type: 'Leave Approved',
    category: 'leave',
    channel: 'email',
    status: 'unread',
    timestamp: '2026-06-02T07:42:00',
  },
  {
    id: 'notif-003',
    title: 'Working Shift Updated',
    message: 'Your working shift has been updated to Morning Shift (09:00 AM – 06:00 PM). View your employee profile for details.',
    module: 'Employees',
    moduleRoute: ROUTES.EMPLOYEES,
    type: 'Shift Assigned',
    category: 'system',
    channel: 'teams',
    status: 'unread',
    timestamp: '2026-06-01T16:30:00',
  },
  {
    id: 'notif-004',
    title: 'Security Alert',
    message: 'A new sign-in was detected from Windows · Chrome · Bengaluru, India. If this was not you, contact IT immediately.',
    module: 'System',
    moduleRoute: ROUTES.SETTINGS,
    type: 'Security Alert',
    category: 'system',
    channel: 'email',
    status: 'read',
    timestamp: '2026-06-01T14:20:00',
  },
  {
    id: 'notif-005',
    title: 'Late Arrival',
    message: 'Your check-in at 9:47 AM was recorded as late. Manager has been notified.',
    module: 'Attendance',
    moduleRoute: ROUTES.ATTENDANCE_HISTORY,
    type: 'Late Arrival',
    category: 'attendance',
    channel: 'in-app',
    status: 'read',
    timestamp: '2026-05-31T09:50:00',
  },
  {
    id: 'notif-006',
    title: 'Leave Pending',
    message: 'Your sick leave request for May 28 is pending approval from your manager.',
    module: 'Leave',
    moduleRoute: ROUTES.LEAVE_HISTORY,
    type: 'Leave Pending',
    category: 'leave',
    channel: 'in-app',
    status: 'read',
    timestamp: '2026-05-30T11:05:00',
  },
  {
    id: 'notif-007',
    title: 'Working Shift Updated',
    message: 'Your working shift for Jun 8 has been changed from Evening to Night Shift. See Employee Management for your schedule.',
    module: 'Employees',
    moduleRoute: ROUTES.EMPLOYEES,
    type: 'Shift Updated',
    category: 'system',
    channel: 'teams',
    status: 'read',
    timestamp: '2026-05-29T18:00:00',
  },
  {
    id: 'notif-008',
    title: 'Missed Check-Out',
    message: 'No check-out was recorded for May 29. Please submit a correction or contact HR.',
    module: 'Attendance',
    moduleRoute: ROUTES.ATTENDANCE,
    type: 'Missed Check-Out',
    category: 'attendance',
    channel: 'email',
    status: 'archived',
    timestamp: '2026-05-29T20:00:00',
  },
  {
    id: 'notif-009',
    title: 'Leave Rejected',
    message: 'Your leave request for May 25 was rejected. Reason: Critical project deadline.',
    module: 'Leave',
    moduleRoute: ROUTES.LEAVE_HISTORY,
    type: 'Leave Rejected',
    category: 'leave',
    channel: 'email',
    status: 'archived',
    timestamp: '2026-05-28T10:15:00',
  },
  {
    id: 'notif-010',
    title: 'Password Changed',
    message: 'Your account password was successfully changed on May 27, 2026 at 3:42 PM.',
    module: 'System',
    moduleRoute: ROUTES.SETTINGS,
    type: 'Password Changed',
    category: 'system',
    channel: 'in-app',
    status: 'read',
    timestamp: '2026-05-27T15:42:00',
  },
  {
    id: 'notif-011',
    title: 'New Role Assigned',
    message: 'You have been assigned the Team Lead role for Engineering. New permissions are now active.',
    module: 'System',
    moduleRoute: ROUTES.SETTINGS,
    type: 'New Role Assigned',
    category: 'system',
    channel: 'teams',
    status: 'read',
    timestamp: '2026-05-26T09:00:00',
  },
  {
    id: 'notif-012',
    title: 'Check-Out Reminder',
    message: 'It is past your scheduled check-out time. Remember to check out before leaving.',
    module: 'Attendance',
    moduleRoute: ROUTES.ATTENDANCE,
    type: 'Check-In Reminder',
    category: 'attendance',
    channel: 'teams',
    status: 'unread',
    timestamp: '2026-06-02T18:05:00',
  },
];

export const DEFAULT_PREFERENCES = {
  attendance: {
    titleKey: 'notifications.pref.attendanceTitle',
    items: [
      { id: 'checkInReminder', labelKey: 'notifications.pref.checkInReminder', inApp: true, email: true, teams: false },
      { id: 'checkOutReminder', labelKey: 'notifications.pref.checkOutReminder', inApp: true, email: false, teams: true },
      { id: 'lateArrivalAlerts', labelKey: 'notifications.pref.lateArrival', inApp: true, email: true, teams: true },
    ],
  },
  leave: {
    titleKey: 'notifications.pref.leaveTitle',
    items: [
      { id: 'leaveRequestPending', labelKey: 'notifications.pref.leavePending', inApp: true, email: true, teams: true },
      { id: 'leaveApproval', labelKey: 'notifications.pref.leaveApproval', inApp: true, email: true, teams: false },
      { id: 'leaveRejection', labelKey: 'notifications.pref.leaveRejection', inApp: true, email: true, teams: false },
      { id: 'leaveStatusUpdates', labelKey: 'notifications.pref.leaveStatus', inApp: true, email: false, teams: true },
    ],
  },
  schedule: {
    titleKey: 'notifications.pref.scheduleTitle',
    items: [
      { id: 'workingShiftUpdated', labelKey: 'notifications.pref.shiftUpdated', inApp: true, email: true, teams: true },
    ],
  },
  system: {
    titleKey: 'notifications.pref.systemTitle',
    items: [
      { id: 'securityAlerts', labelKey: 'notifications.pref.securityAlerts', inApp: true, email: true, teams: false },
      { id: 'passwordChanges', labelKey: 'notifications.pref.passwordChanges', inApp: true, email: true, teams: false },
      { id: 'accountUpdates', labelKey: 'notifications.pref.accountUpdates', inApp: true, email: false, teams: false },
    ],
  },
};

export function formatRelativeTime(timestamp, t) {
  const now = new Date('2026-06-02T12:00:00');
  const date = new Date(timestamp);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (t) {
    if (diffMins < 1) return t('notifications.time.justNow');
    if (diffMins < 60) return t('notifications.time.minutesAgo', { count: diffMins });
    if (diffHours < 24) return t('notifications.time.hoursAgo', { count: diffHours });
    if (diffDays < 7) return t('notifications.time.daysAgo', { count: diffDays });
  } else {
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getMessagePreview(message, maxLength = 90) {
  if (message.length <= maxLength) return message;
  return `${message.slice(0, maxLength).trim()}…`;
}

export function filterNotifications(notifications, { tab, search, type, status, dateFrom, dateTo }) {
  return notifications.filter((n) => {
    if (tab === 'unread' && n.status !== 'unread') return false;
    if (tab === 'teams' && n.channel !== 'teams') return false;
    if (tab === 'email' && n.channel !== 'email') return false;
    if (tab === 'in-app' && n.channel !== 'in-app') return false;

    if (search) {
      const q = search.toLowerCase();
      const haystack = `${n.title} ${n.message} ${n.module} ${n.type}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (type && n.type !== type) return false;
    if (status && n.status !== status) return false;

    if (dateFrom) {
      const d = n.timestamp.slice(0, 10);
      if (d < dateFrom) return false;
    }
    if (dateTo) {
      const d = n.timestamp.slice(0, 10);
      if (d > dateTo) return false;
    }

    return true;
  });
}

export function clonePreferences(prefs) {
  const cloned = {};
  Object.keys(prefs).forEach((section) => {
    cloned[section] = {
      ...prefs[section],
      items: prefs[section].items.map((item) => ({ ...item })),
    };
  });
  return cloned;
}
