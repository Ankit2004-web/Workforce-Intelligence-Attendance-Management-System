export const ATTENDANCE_STATUSES = ['Present', 'Late', 'Absent', 'Half Day'];

export const ATTENDANCE_SOURCES = ['Web Portal', 'Mobile App', 'Biometric', 'Manual Entry'];

export const APPROVAL_STATUSES = ['Pending', 'Approved', 'Rejected'];

export const MOCK_TODAY_ATTENDANCE = {
  employeeName: 'Neha Gupta',
  employeeCode: 'EMP-1001',
  date: '2026-06-02',
  shift: 'General Shift (9:00 AM – 6:00 PM)',
  shiftStart: '9:00 AM',
  shiftEnd: '6:00 PM',
  currentStatus: 'Present',
  workHours: '0h 0m',
  breakHours: '0h 0m',
};

export const MOCK_ATTENDANCE_HISTORY = [
  { id: 'att-001', date: '2026-06-02', checkIn: '8:42 AM', checkOut: '—', workHours: '—', breakHours: '0h 45m', status: 'Present', source: 'Web Portal' },
  { id: 'att-002', date: '2026-06-01', checkIn: '8:55 AM', checkOut: '6:05 PM', workHours: '8h 10m', breakHours: '1h 00m', status: 'Late', source: 'Mobile App' },
  { id: 'att-003', date: '2026-05-30', checkIn: '8:30 AM', checkOut: '6:00 PM', workHours: '8h 30m', breakHours: '0h 45m', status: 'Present', source: 'Biometric' },
  { id: 'att-004', date: '2026-05-29', checkIn: '9:15 AM', checkOut: '1:00 PM', workHours: '3h 45m', breakHours: '0h 15m', status: 'Half Day', source: 'Web Portal' },
  { id: 'att-005', date: '2026-05-28', checkIn: '—', checkOut: '—', workHours: '0h 0m', breakHours: '0h 0m', status: 'Absent', source: '—' },
  { id: 'att-006', date: '2026-05-27', checkIn: '8:38 AM', checkOut: '6:12 PM', workHours: '8h 34m', breakHours: '1h 00m', status: 'Present', source: 'Mobile App' },
  { id: 'att-007', date: '2026-05-26', checkIn: '8:45 AM', checkOut: '6:00 PM', workHours: '8h 15m', breakHours: '0h 45m', status: 'Present', source: 'Web Portal' },
  { id: 'att-008', date: '2026-05-23', checkIn: '9:05 AM', checkOut: '6:08 PM', workHours: '8h 03m', breakHours: '1h 00m', status: 'Late', source: 'Biometric' },
  { id: 'att-009', date: '2026-05-22', checkIn: '8:32 AM', checkOut: '6:00 PM', workHours: '8h 28m', breakHours: '0h 45m', status: 'Present', source: 'Web Portal' },
  { id: 'att-010', date: '2026-05-21', checkIn: '8:40 AM', checkOut: '5:55 PM', workHours: '8h 15m', breakHours: '0h 45m', status: 'Present', source: 'Mobile App' },
  { id: 'att-011', date: '2026-05-20', checkIn: '8:50 AM', checkOut: '6:10 PM', workHours: '8h 20m', breakHours: '1h 00m', status: 'Late', source: 'Manual Entry' },
  { id: 'att-012', date: '2026-05-19', checkIn: '8:35 AM', checkOut: '6:00 PM', workHours: '8h 25m', breakHours: '0h 45m', status: 'Present', source: 'Web Portal' },
];

export const MOCK_APPROVAL_REQUESTS = [
  {
    id: 'req-001',
    employeeName: 'Rahul Mehta',
    employeeCode: 'EMP-1002',
    department: 'Engineering',
    attendanceDate: '2026-06-01',
    requestedChange: 'Check-out time: 6:00 PM → 6:45 PM',
    reason: 'Client meeting ran over scheduled time. Requesting correction for accurate payroll.',
    status: 'Pending',
    checkIn: '9:15 AM',
    checkOut: '6:45 PM',
    workHours: '8h 30m',
    breakHours: '1h 00m',
    submittedAt: '2026-06-02 10:30 AM',
  },
  {
    id: 'req-002',
    employeeName: 'Sneha Reddy',
    employeeCode: 'EMP-1003',
    department: 'Sales',
    attendanceDate: '2026-05-30',
    requestedChange: 'Status: Late → Present',
    reason: 'Biometric device was offline. Checked in via mobile at 8:28 AM.',
    status: 'Pending',
    checkIn: '8:28 AM',
    checkOut: '6:00 PM',
    workHours: '8h 32m',
    breakHours: '0h 45m',
    submittedAt: '2026-05-31 9:15 AM',
  },
  {
    id: 'req-003',
    employeeName: 'Vikram Singh',
    employeeCode: 'EMP-1004',
    department: 'Marketing',
    attendanceDate: '2026-05-28',
    requestedChange: 'Check-in time: — → 8:50 AM',
    reason: 'Forgot to check in upon arrival. Was present for full shift.',
    status: 'Pending',
    checkIn: '8:50 AM',
    checkOut: '6:00 PM',
    workHours: '8h 10m',
    breakHours: '1h 00m',
    submittedAt: '2026-05-29 11:00 AM',
  },
  {
    id: 'req-004',
    employeeName: 'Karan Joshi',
    employeeCode: 'EMP-1012',
    department: 'Operations',
    attendanceDate: '2026-05-25',
    requestedChange: 'Check-out time: 5:30 PM → 6:00 PM',
    reason: 'Left early due to system issue but returned to complete shift.',
    status: 'Approved',
    checkIn: '8:40 AM',
    checkOut: '6:00 PM',
    workHours: '8h 20m',
    breakHours: '0h 45m',
    submittedAt: '2026-05-26 8:00 AM',
  },
  {
    id: 'req-005',
    employeeName: 'Meera Patel',
    employeeCode: 'EMP-1007',
    department: 'Finance',
    attendanceDate: '2026-05-22',
    requestedChange: 'Status: Absent → Present',
    reason: 'Was on approved client site visit. No network for check-in.',
    status: 'Rejected',
    checkIn: '—',
    checkOut: '—',
    workHours: '0h 0m',
    breakHours: '0h 0m',
    submittedAt: '2026-05-23 2:30 PM',
    rejectReason: 'Client site visit not pre-approved in system.',
  },
];

export function getStatusVariant(status) {
  const map = {
    Present: 'present',
    Late: 'late',
    Absent: 'absent',
    'Half Day': 'half-day',
    Pending: 'pending',
    Approved: 'approved',
    Rejected: 'rejected',
  };
  return map[status] || 'neutral';
}

export function formatTimeNow() {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function calculateDuration(startMs, endMs) {
  const diff = Math.max(0, endMs - startMs);
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}
