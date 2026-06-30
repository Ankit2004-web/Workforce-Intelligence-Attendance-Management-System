export const SHIFT_TEMPLATES = [
  {
    id: 'morning',
    name: 'Morning Shift',
    time: '09:00 AM – 06:00 PM',
    start: '09:00',
    end: '18:00',
    color: 'morning',
  },
  {
    id: 'evening',
    name: 'Evening Shift',
    time: '02:00 PM – 11:00 PM',
    start: '14:00',
    end: '23:00',
    color: 'evening',
  },
  {
    id: 'night',
    name: 'Night Shift',
    time: '10:00 PM – 07:00 AM',
    start: '22:00',
    end: '07:00',
    color: 'night',
  },
  {
    id: 'general',
    name: 'General Shift',
    time: '10:00 AM – 07:00 PM',
    start: '10:00',
    end: '19:00',
    color: 'general',
  },
  {
    id: 'general-tech',
    name: 'General Shift (Technology)',
    time: '12:00 PM – 09:00 PM',
    start: '12:00',
    end: '21:00',
    color: 'morning',
  },
  {
    id: 'general-graphics',
    name: 'General Shift (Graphics)',
    time: '03:00 PM – 10:00 PM',
    start: '15:00',
    end: '22:00',
    color: 'evening',
  },
];

export const SHIFT_TYPES = [
  'Morning Shift',
  'Evening Shift',
  'Night Shift',
  'General Shift',
  'Weekly Off',
  'Holiday',
];

export const TEAMS = ['Team Alpha', 'Team Beta', 'Team Gamma', 'All Teams'];

export const DEPARTMENTS = ['Technology', 'Sales', 'Marketing', 'Operations', 'HR', 'Finance', 'Graphics', 'All Departments'];

export const SHIFT_COLORS = {
  morning: { bg: '#dbeafe', border: '#1f6feb', text: '#1e40af' },
  evening: { bg: '#fef3c7', border: '#f59e0b', text: '#b45309' },
  night: { bg: '#ede9fe', border: '#7c3aed', text: '#5b21b6' },
  general: { bg: '#d1fae5', border: '#0e9f6e', text: '#065f46' },
  off: { bg: '#f1f5f9', border: '#94a3b8', text: '#64748b' },
  holiday: { bg: '#fee2e2', border: '#dc2626', text: '#991b1b' },
  conflict: { bg: '#fef2f2', border: '#dc2626', text: '#991b1b' },
};

export const MOCK_HOLIDAYS = [
  { date: '2026-06-02', name: 'Company Foundation Day' },
  { date: '2026-06-15', name: 'Regional Holiday' },
];

const shiftTypeToKey = {
  'Morning Shift': 'morning',
  'Evening Shift': 'evening',
  'Night Shift': 'night',
  'General Shift': 'general',
  'General Shift (Technology)': 'general',
  'General Shift (Graphics)': 'general',
  'Weekly Off': 'off',
  Holiday: 'holiday',
  Leave: 'leave',
  'On Leave': 'leave',
  Overtime: 'overtime',
};

export function getShiftColorKey(shiftType) {
  const type = String(shiftType ?? '').toLowerCase();
  if (type.includes('leave')) return 'leave';
  if (type.includes('overtime')) return 'overtime';
  if (type.includes('holiday')) return 'holiday';
  if (type.includes('weekly') || type.includes('off')) return 'off';
  if (type.includes('morning')) return 'morning';
  if (type.includes('evening')) return 'evening';
  if (type.includes('night')) return 'night';
  return shiftTypeToKey[shiftType] || 'general';
}

function buildCalendarData() {
  const data = {};
  const teams = ['Team Alpha', 'Team Beta', 'Team Gamma'];
  const shifts = ['Morning Shift', 'Evening Shift', 'Night Shift', 'General Shift', 'Weekly Off'];

  for (let day = 1; day <= 30; day++) {
    const date = `2026-06-${String(day).padStart(2, '0')}`;
    const isSunday = new Date(date).getDay() === 0;
    const isSaturday = new Date(date).getDay() === 6;
    const isWeekend = isSunday || isSaturday;
    const holiday = MOCK_HOLIDAYS.find((h) => h.date === date);

    teams.forEach((team, ti) => {
      DEPARTMENTS.slice(0, -1).forEach((dept, di) => {
        let shiftType;
        let count;
        let hasConflict = false;

        if (holiday) {
          shiftType = 'Holiday';
          count = 0;
        } else if (isWeekend) {
          shiftType = 'Weekly Off';
          count = 0;
        } else {
          shiftType = shifts[(day + ti + di) % 4];
          count = Math.floor(Math.random() * 8) + 4;
          if (day === 8 && ti === 0) hasConflict = true;
          if (day === 12 && ti === 1) hasConflict = true;
        }

        const key = `${date}|${team}|${dept}`;
        data[key] = {
          date,
          team,
          department: dept,
          shiftType,
          employeeCount: count,
          hasConflict,
          holidayName: holiday?.name,
        };
      });
    });
  }
  return data;
}

export const MOCK_CALENDAR_DATA = buildCalendarData();

export const MOCK_ASSIGNMENT_EMPLOYEES = [
  { id: 'emp-001', employeeCode: 'EMP-1001', name: 'Neha Gupta', department: 'Technology', team: 'Team Alpha', currentShift: 'General Shift', newShift: '' },
  { id: 'emp-002', employeeCode: 'EMP-1002', name: 'Rahul Mehta', department: 'Technology', team: 'Team Alpha', currentShift: 'General Shift', newShift: '' },
  { id: 'emp-003', employeeCode: 'EMP-1003', name: 'Sneha Reddy', department: 'Sales', team: 'Team Beta', currentShift: 'General Shift', newShift: '' },
  { id: 'emp-004', employeeCode: 'EMP-1004', name: 'Vikram Singh', department: 'Marketing', team: 'Team Beta', currentShift: 'Evening Shift', newShift: '' },
  { id: 'emp-005', employeeCode: 'EMP-1005', name: 'Kavita Nair', department: 'HR', team: 'Team Gamma', currentShift: 'General Shift', newShift: '' },
  { id: 'emp-006', employeeCode: 'EMP-1006', name: 'Deepak Iyer', department: 'Finance', team: 'Team Gamma', currentShift: 'Morning Shift', newShift: '' },
  { id: 'emp-007', employeeCode: 'EMP-1007', name: 'Meera Patel', department: 'Finance', team: 'Team Alpha', currentShift: 'Night Shift', newShift: '' },
  { id: 'emp-009', employeeCode: 'EMP-1009', name: 'Priya Sharma', department: 'Technology', team: 'Team Alpha', currentShift: 'General Shift', newShift: '' },
  { id: 'emp-010', employeeCode: 'EMP-1010', name: 'Sanjay Rao', department: 'Operations', team: 'Team Beta', currentShift: 'Evening Shift', newShift: '' },
  { id: 'emp-011', employeeCode: 'EMP-1011', name: 'Nina Patel', department: 'Operations', team: 'Team Gamma', currentShift: 'General Shift', newShift: '' },
];

export function getCalendarEntries(filters, viewDate, viewMode) {
  const { team, department, shiftType } = filters;
  const entries = Object.values(MOCK_CALENDAR_DATA).filter((entry) => {
    if (team && team !== 'All Teams' && entry.team !== team) return false;
    if (department && department !== 'All Departments' && entry.department !== department) return false;
    if (shiftType && entry.shiftType !== shiftType) return false;
    return isDateInView(entry.date, viewDate, viewMode);
  });
  return entries;
}

function isDateInView(dateStr, viewDate, viewMode) {
  const d = new Date(dateStr);
  const v = new Date(viewDate);
  if (viewMode === 'month') {
    return d.getMonth() === v.getMonth() && d.getFullYear() === v.getFullYear();
  }
  const weekStart = getWeekStart(v);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  return d >= weekStart && d <= weekEnd;
}

export function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatDateKey(date) {
  return date.toISOString().slice(0, 10);
}

export function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

export function validateShiftAssignment(employees, template, effectiveDate, endDate, t) {
  const warnings = [];
  const errors = [];
  const msg = (key, fallback, params) => (t ? t(key, params ?? fallback) : fallback);

  if (!template) errors.push(msg('validation.shiftTemplateRequired', 'Shift template is required'));
  if (!effectiveDate) errors.push(msg('validation.effectiveDateRequired', 'Effective date is required'));
  if (!endDate) errors.push(msg('validation.endDateRequired', 'End date is required'));
  if (effectiveDate && endDate && endDate < effectiveDate) {
    errors.push(msg('validation.endDateAfterEffective', 'End date must be on or after effective date'));
  }

  const assigned = employees.filter((e) => e.newShift);
  if (assigned.length === 0) {
    warnings.push({
      type: 'info',
      message: msg('shift.noEmployeesSelected', 'No employees selected for new shift assignment'),
    });
  }

  assigned.forEach((emp) => {
    if (emp.newShift === emp.currentShift) {
      warnings.push({
        type: 'duplicate',
        message: msg('shift.duplicateShift', `${emp.name}: New shift matches current shift (${emp.currentShift})`, {
          name: emp.name,
          shift: emp.currentShift,
        }),
        employeeId: emp.id,
      });
    }
    if (emp.currentShift === 'Night Shift' && emp.newShift === 'Morning Shift') {
      warnings.push({
        type: 'rest',
        message: msg('shift.insufficientRest', `${emp.name}: Insufficient rest period between Night and Morning shift`, {
          name: emp.name,
        }),
        employeeId: emp.id,
      });
    }
    if (emp.currentShift === 'Evening Shift' && emp.newShift === 'Morning Shift') {
      warnings.push({
        type: 'overlap',
        message: `${emp.name}: Potential shift overlap — Evening to Morning transition`,
        employeeId: emp.id,
      });
    }
  });

  const shiftGroups = {};
  assigned.forEach((emp) => {
    if (!shiftGroups[emp.newShift]) shiftGroups[emp.newShift] = [];
    shiftGroups[emp.newShift].push(emp.name);
  });

  return { errors, warnings };
}
