import { MOCK_HOLIDAYS, TEAMS, formatDateKey } from '../services/mockShiftData';
import { getShiftCategory, datesInRange } from './shiftCalendarUtils';
import { getDraftStore } from './shiftCalendarStore';

const WORKING_CATEGORIES = new Set(['morning', 'evening', 'night', 'general', 'overtime']);
const MAX_WEEKLY_HOURS = 48;
const STANDARD_SHIFT_HOURS = 8;

export function inferTeam(employee, index = 0) {
  if (employee?.team && employee.team !== 'All Teams') return employee.team;
  const teams = TEAMS.filter((t) => t !== 'All Teams');
  const seed = employee?.employeeCode ?? employee?.publicId ?? index;
  const hash = String(seed).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return teams[hash % teams.length];
}

function shiftHours(start, end) {
  if (!start || !end) return STANDARD_SHIFT_HOURS;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let minutes = (eh * 60 + em) - (sh * 60 + sm);
  if (minutes <= 0) minutes += 24 * 60;
  return minutes / 60;
}

export function isWorkingShift(shiftType) {
  return WORKING_CATEGORIES.has(getShiftCategory(shiftType));
}

export function buildDetailRecords({
  rawCalendarItems = [],
  employees = [],
  leaveRequests = [],
  shiftTemplates = [],
  from,
  to,
}) {
  const employeeMap = Object.fromEntries(
    employees.map((emp, index) => [emp.publicId ?? emp.id, { ...emp, team: inferTeam(emp, index) }]),
  );
  const templateMap = Object.fromEntries(
    shiftTemplates.map((tpl) => [tpl.publicId ?? tpl.id, tpl]),
  );

  const details = rawCalendarItems.map((item) => {
    const emp = employeeMap[item.employeePublicId] ?? {};
    const tpl = templateMap[item.shiftPublicId] ?? {};
    return {
      id: `api-${item.date}-${item.employeePublicId}-${item.shiftPublicId}`,
      source: 'api',
      date: String(item.date).slice(0, 10),
      employeePublicId: item.employeePublicId,
      employeeName: item.employeeName ?? emp.name ?? 'Unknown',
      employeeCode: item.employeeCode ?? emp.employeeCode ?? '—',
      shiftPublicId: item.shiftPublicId,
      shiftType: item.shiftType ?? tpl.templateName ?? 'General Shift',
      startTime: tpl.startTime ?? tpl.start ?? '09:00',
      endTime: tpl.endTime ?? tpl.end ?? '18:00',
      department: emp.department ?? 'Unknown',
      team: emp.team ?? inferTeam(emp),
      notes: '',
      status: 'published',
      hasConflict: false,
      isOvertime: shiftHours(tpl.startTime ?? tpl.start, tpl.endTime ?? tpl.end) > STANDARD_SHIFT_HOURS,
    };
  });

  const store = getDraftStore();
  store.drafts.forEach((draft) => {
    if (draft.date >= from && draft.date <= to && !store.removed.includes(draft.id)) {
      details.push({
        ...draft,
        source: 'draft',
        hasConflict: false,
      });
    }
  });

  leaveRequests
    .filter((req) => req.status === 'Approved')
    .forEach((req) => {
      const fromDate = new Date(String(req.fromDate ?? req.startDate).slice(0, 10));
      const toDate = new Date(String(req.toDate ?? req.endDate).slice(0, 10));
      for (let d = new Date(fromDate); d <= toDate; d.setDate(d.getDate() + 1)) {
        const dateKey = formatDateKey(d);
        if (dateKey < from || dateKey > to) continue;
        const emp = employeeMap[req.employeePublicId] ?? {};
        details.push({
          id: `leave-${dateKey}-${req.employeePublicId ?? req.id}`,
          source: 'leave',
          date: dateKey,
          employeePublicId: req.employeePublicId,
          employeeName: req.employeeName ?? emp.name ?? 'Unknown',
          employeeCode: req.employeeCode ?? emp.employeeCode ?? '—',
          shiftType: 'On Leave',
          department: emp.department ?? req.department ?? 'Unknown',
          team: emp.team ?? inferTeam(emp),
          status: 'published',
          hasConflict: false,
        });
      }
    });

  MOCK_HOLIDAYS.forEach((holiday) => {
    if (holiday.date >= from && holiday.date <= to) {
      details.push({
        id: `holiday-${holiday.date}`,
        source: 'holiday',
        date: holiday.date,
        shiftType: 'Holiday',
        holidayName: holiday.name,
        employeeCount: 0,
        department: 'All Departments',
        team: 'All Teams',
        status: 'published',
        hasConflict: false,
      });
    }
  });

  for (let d = new Date(from); d <= new Date(to); d.setDate(d.getDate() + 1)) {
    const dateKey = formatDateKey(d);
    if (d.getDay() === 0) {
      details.push({
        id: `off-${dateKey}`,
        source: 'off',
        date: dateKey,
        shiftType: 'Weekly Off',
        department: 'All Departments',
        team: 'All Teams',
        status: 'published',
        hasConflict: false,
      });
    }
  }

  markConflicts(details);
  return details.filter((item) => !getDraftStore().removed.includes(item.id));
}

function markConflicts(details) {
  const byEmployeeDate = {};
  details.forEach((item) => {
    if (!item.employeePublicId || !isWorkingShift(item.shiftType)) return;
    const key = `${item.date}|${item.employeePublicId}`;
    if (!byEmployeeDate[key]) byEmployeeDate[key] = [];
    byEmployeeDate[key].push(item);
  });

  Object.values(byEmployeeDate).forEach((group) => {
    if (group.length > 1) {
      group.forEach((item) => { item.hasConflict = true; });
    }
  });
}

export function aggregateDetailRecords(details) {
  const map = {};

  details.forEach((item) => {
    const category = getShiftCategory(item.shiftType);
    const key = `${item.date}|${item.team ?? 'All Teams'}|${item.department ?? 'All Departments'}|${category}`;

    if (!map[key]) {
      map[key] = {
        id: key,
        date: item.date,
        team: item.team ?? 'All Teams',
        department: item.department ?? 'All Departments',
        shiftType: item.shiftType,
        category,
        employeeCount: 0,
        hasConflict: false,
        holidayName: item.holidayName ?? null,
        employees: [],
        status: item.status ?? 'published',
      };
    }

    if (category === 'holiday' || category === 'off') {
      map[key].holidayName = item.holidayName ?? map[key].holidayName;
    } else if (item.employeePublicId) {
      map[key].employeeCount += 1;
      map[key].employees.push(item);
    }

    if (item.hasConflict) map[key].hasConflict = true;
    if (item.status === 'draft') map[key].status = 'draft';
  });

  return Object.values(map);
}

export function filterCalendarData(entries, filters) {
  const {
    team,
    department,
    shiftType,
    legendFilter,
    sidebarFilter,
    employeeSearch,
    viewOwnEmployeeId,
    managerDepartment,
  } = filters;

  return entries.filter((entry) => {
    if (viewOwnEmployeeId) {
      const own = entry.employees?.some((e) => e.employeePublicId === viewOwnEmployeeId)
        || entry.employeePublicId === viewOwnEmployeeId;
      if (!own && !['holiday', 'off'].includes(entry.category)) return false;
    }

    if (managerDepartment && entry.department && entry.department !== managerDepartment
      && entry.department !== 'All Departments') {
      return false;
    }

    if (team && team !== 'All Teams' && entry.team !== team) return false;
    if (department && department !== 'All Departments' && entry.department !== department) return false;
    if (shiftType && entry.shiftType !== shiftType) return false;

    if (legendFilter === 'conflict') {
      if (!entry.hasConflict) return false;
    } else if (legendFilter && entry.category !== legendFilter) return false;

    if (sidebarFilter) {
      if (sidebarFilter === 'leave' && entry.category !== 'leave') return false;
      if (sidebarFilter === 'conflict' && !entry.hasConflict) return false;
      if (sidebarFilter === 'open' && entry.employeeCount > 0) return false;
      if (['morning', 'evening', 'night', 'general'].includes(sidebarFilter) && entry.category !== sidebarFilter) {
        return false;
      }
    }

    if (employeeSearch?.trim()) {
      const term = employeeSearch.trim().toLowerCase();
      const names = entry.employees?.map((e) => `${e.employeeName} ${e.employeeCode}`.toLowerCase()) ?? [];
      if (entry.employeeName) names.push(entry.employeeName.toLowerCase());
      if (!names.some((name) => name.includes(term))) return false;
    }

    return true;
  });
}

export function getEmployeeSearchHighlight(details, term) {
  if (!term?.trim()) return new Set();
  const search = term.trim().toLowerCase();
  const ids = new Set();
  details.forEach((item) => {
    const hay = `${item.employeeName ?? ''} ${item.employeeCode ?? ''}`.toLowerCase();
    if (hay.includes(search)) ids.add(item.employeePublicId);
  });
  return ids;
}

export function validateAssignment({
  employeePublicIds,
  startDate,
  endDate,
  date,
  shiftType,
  existingDetails,
  leaveRequests,
  shiftTemplates,
}) {
  const errors = [];
  const warnings = [];

  const rangeStart = startDate ?? date;
  const rangeEnd = endDate ?? date ?? startDate;

  if (!employeePublicIds?.length) errors.push('Select at least one employee.');
  if (!rangeStart) errors.push('Start date is required.');
  if (!rangeEnd) errors.push('End date is required.');
  if (rangeStart && rangeEnd && rangeEnd < rangeStart) {
    errors.push('End date must be on or after start date.');
  }
  if (!shiftType) errors.push('Shift type is required.');

  const assignmentDates = datesInRange(rangeStart, rangeEnd);
  if (rangeStart && rangeEnd && rangeEnd >= rangeStart && assignmentDates.length === 0) {
    errors.push('Invalid date range.');
  }

  const tpl = shiftTemplates.find((t) => t.templateName === shiftType || t.name === shiftType);
  const hours = shiftHours(tpl?.startTime ?? tpl?.start, tpl?.endTime ?? tpl?.end);

  employeePublicIds.forEach((empId) => {
    assignmentDates.forEach((assignmentDate) => {
      const onLeave = leaveRequests.some((req) => {
        if (req.status !== 'Approved' || req.employeePublicId !== empId) return false;
        const from = String(req.fromDate ?? req.startDate).slice(0, 10);
        const to = String(req.toDate ?? req.endDate).slice(0, 10);
        return assignmentDate >= from && assignmentDate <= to;
      });
      if (onLeave) errors.push(`Employee is on approved leave on ${assignmentDate}.`);

      const sameDay = existingDetails.filter(
        (d) => d.employeePublicId === empId && d.date === assignmentDate && isWorkingShift(d.shiftType),
      );
      if (sameDay.length > 0) errors.push(`Employee already has an overlapping shift on ${assignmentDate}.`);

      const weekStart = new Date(`${assignmentDate}T00:00:00`);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      let weeklyHours = hours;
      for (let i = 0; i < 7; i += 1) {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        const key = formatDateKey(d);
        if (key === assignmentDate) continue;
        existingDetails
          .filter((item) => item.employeePublicId === empId && item.date === key && isWorkingShift(item.shiftType))
          .forEach(() => { weeklyHours += hours; });
      }
      if (weeklyHours > MAX_WEEKLY_HOURS) {
        warnings.push('Assigning this shift may exceed maximum weekly working hours.');
      }
      if (hours > STANDARD_SHIFT_HOURS) {
        warnings.push('This assignment may count as overtime.');
      }
    });
  });

  return { errors, warnings };
}

export function buildCopyWeekDrafts(details, targetFrom, targetTo) {
  const targetStart = new Date(targetFrom);
  const targetEnd = new Date(targetTo);
  const spanDays = Math.round((targetEnd - targetStart) / 86400000) + 1;
  const sourceEnd = new Date(targetStart);
  sourceEnd.setDate(sourceEnd.getDate() - 1);
  const sourceStart = new Date(sourceEnd);
  sourceStart.setDate(sourceStart.getDate() - (spanDays - 1));

  const sourceFrom = formatDateKey(sourceStart);
  const sourceTo = formatDateKey(sourceEnd);

  const sourceItems = details.filter(
    (item) => item.date >= sourceFrom && item.date <= sourceTo && item.source !== 'holiday' && item.source !== 'off',
  );

  const drafts = [];
  sourceItems.forEach((item) => {
    const offset = Math.round(
      (new Date(item.date) - new Date(sourceFrom)) / 86400000,
    );
    const newDate = new Date(targetStart);
    newDate.setDate(newDate.getDate() + offset);
    const dateKey = formatDateKey(newDate);
    if (dateKey > targetTo) return;

    drafts.push({
      id: `copy-${dateKey}-${item.employeePublicId}-${Date.now()}`,
      source: 'draft',
      date: dateKey,
      employeePublicId: item.employeePublicId,
      employeeName: item.employeeName,
      employeeCode: item.employeeCode,
      shiftPublicId: item.shiftPublicId,
      shiftType: item.shiftType,
      startTime: item.startTime,
      endTime: item.endTime,
      department: item.department,
      team: item.team,
      notes: 'Copied from previous week',
      status: 'draft',
      hasConflict: false,
    });
  });

  return drafts;
}

export function buildAutoScheduleDrafts({
  employees,
  leaveRequests,
  existingDetails,
  shiftTemplates,
  from,
  to,
  department,
  team,
}) {
  const workingTemplates = shiftTemplates.filter((tpl) => {
    const name = tpl.templateName ?? tpl.name ?? '';
    return ['Morning', 'Evening', 'Night', 'General'].some((token) => name.includes(token));
  });

  if (workingTemplates.length === 0) return [];

  const eligible = employees.filter((emp) => {
    if (department && department !== 'All Departments' && emp.department !== department) return false;
    if (team && team !== 'All Teams' && inferTeam(emp) !== team) return false;
    return true;
  });

  const drafts = [];
  let templateIndex = 0;

  for (let d = new Date(from); d <= new Date(to); d.setDate(d.getDate() + 1)) {
    const dateKey = formatDateKey(d);
    if (d.getDay() === 0) continue;

    eligible.forEach((emp, empIndex) => {
      const onLeave = leaveRequests.some((req) => {
        if (req.status !== 'Approved' || req.employeePublicId !== (emp.publicId ?? emp.id)) return false;
        const lf = String(req.fromDate ?? req.startDate).slice(0, 10);
        const lt = String(req.toDate ?? req.endDate).slice(0, 10);
        return dateKey >= lf && dateKey <= lt;
      });
      if (onLeave) return;

      const already = existingDetails.some(
        (item) => item.employeePublicId === (emp.publicId ?? emp.id)
          && item.date === dateKey
          && isWorkingShift(item.shiftType),
      );
      if (already) return;

      const tpl = workingTemplates[(templateIndex + empIndex) % workingTemplates.length];
      templateIndex += 1;

      drafts.push({
        id: `auto-${dateKey}-${emp.publicId ?? emp.id}`,
        source: 'draft',
        date: dateKey,
        employeePublicId: emp.publicId ?? emp.id,
        employeeName: emp.name ?? `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.trim(),
        employeeCode: emp.employeeCode ?? '—',
        shiftPublicId: tpl.publicId ?? tpl.id,
        shiftType: tpl.templateName ?? tpl.name,
        startTime: tpl.startTime ?? tpl.start,
        endTime: tpl.endTime ?? tpl.end,
        department: emp.department ?? 'Unknown',
        team: inferTeam(emp, empIndex),
        notes: 'Auto-scheduled',
        status: 'draft',
        hasConflict: false,
      });
    });
  }

  return drafts;
}

export function getPeriodBounds(viewDate, viewMode) {
  const start = new Date(viewDate);
  const end = new Date(viewDate);
  if (viewMode === 'month') {
    start.setDate(1);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
  } else {
    start.setDate(start.getDate() - start.getDay());
    end.setDate(start.getDate() + 6);
  }
  return { from: formatDateKey(start), to: formatDateKey(end) };
}
