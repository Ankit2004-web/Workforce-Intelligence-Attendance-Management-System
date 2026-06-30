import { formatDateKey } from '../services/mockShiftData';

export const SHIFT_CATEGORIES = {
  morning: 'morning',
  evening: 'evening',
  night: 'night',
  general: 'general',
  leave: 'leave',
  holiday: 'holiday',
  off: 'off',
  overtime: 'overtime',
};

export const CATEGORY_LABEL_KEYS = {
  morning: 'enum.shift.morning',
  evening: 'enum.shift.evening',
  night: 'enum.shift.night',
  general: 'enum.shift.general',
  leave: 'shift.category.leave',
  holiday: 'enum.shift.holiday',
  off: 'enum.shift.weeklyOff',
  overtime: 'shift.category.overtime',
};

export const CATEGORY_DISPLAY_ORDER = [
  'morning',
  'evening',
  'night',
  'general',
  'leave',
  'overtime',
  'holiday',
  'off',
];

export function getShiftCategory(shiftType) {
  const type = String(shiftType ?? '').toLowerCase();
  if (type.includes('holiday')) return SHIFT_CATEGORIES.holiday;
  if (type.includes('weekly') || type === 'off' || type.includes('week off')) return SHIFT_CATEGORIES.off;
  if (type.includes('leave')) return SHIFT_CATEGORIES.leave;
  if (type.includes('overtime')) return SHIFT_CATEGORIES.overtime;
  if (type.includes('morning')) return SHIFT_CATEGORIES.morning;
  if (type.includes('evening')) return SHIFT_CATEGORIES.evening;
  if (type.includes('night')) return SHIFT_CATEGORIES.night;
  if (type.includes('general')) return SHIFT_CATEGORIES.general;
  return SHIFT_CATEGORIES.general;
}

export function aggregateDayShifts(entries) {
  const map = {};

  entries.forEach((entry) => {
    const category = getShiftCategory(entry.shiftType);
    if (!map[category]) {
      map[category] = {
        category,
        shiftType: entry.shiftType,
        totalCount: 0,
        hasConflict: false,
        holidayName: entry.holidayName ?? null,
      };
    }

    if (category === SHIFT_CATEGORIES.holiday || category === SHIFT_CATEGORIES.off) {
      map[category].totalCount = Math.max(map[category].totalCount, entry.employeeCount ?? 0);
    } else {
      map[category].totalCount += Number(entry.employeeCount ?? 0);
    }

    if (entry.hasConflict) map[category].hasConflict = true;
    if (entry.holidayName) map[category].holidayName = entry.holidayName;
  });

  return CATEGORY_DISPLAY_ORDER
    .filter((category) => map[category])
    .map((category) => map[category]);
}

export function getDaySummary(entries) {
  const aggregated = aggregateDayShifts(entries);
  const workingCategories = new Set([
    SHIFT_CATEGORIES.morning,
    SHIFT_CATEGORIES.evening,
    SHIFT_CATEGORIES.night,
    SHIFT_CATEGORIES.general,
    SHIFT_CATEGORIES.overtime,
  ]);

  const scheduled = aggregated
    .filter((item) => workingCategories.has(item.category))
    .reduce((sum, item) => sum + item.totalCount, 0);

  const leave = aggregated.find((item) => item.category === SHIFT_CATEGORIES.leave)?.totalCount ?? 0;
  const holidays = aggregated.filter((item) => item.category === SHIFT_CATEGORIES.holiday).length;
  const conflicts = entries.filter((entry) => entry.hasConflict).length;
  const openShifts = entries.filter((entry) => {
    const category = getShiftCategory(entry.shiftType);
    return workingCategories.has(category) && Number(entry.employeeCount ?? 0) === 0;
  }).length;

  return {
    aggregated,
    scheduled,
    leave,
    holidays,
    conflicts,
    openShifts,
    morning: aggregated.find((item) => item.category === SHIFT_CATEGORIES.morning)?.totalCount ?? 0,
    evening: aggregated.find((item) => item.category === SHIFT_CATEGORIES.evening)?.totalCount ?? 0,
    night: aggregated.find((item) => item.category === SHIFT_CATEGORIES.night)?.totalCount ?? 0,
    general: aggregated.find((item) => item.category === SHIFT_CATEGORIES.general)?.totalCount ?? 0,
  };
}

export function computeCalendarKpis(entries, referenceDate = new Date()) {
  const todayKey = formatDateKey(referenceDate);
  const todayEntries = entries.filter((entry) => entry.date === todayKey);
  const todaySummary = getDaySummary(todayEntries);

  const workingCategories = new Set([
    SHIFT_CATEGORIES.morning,
    SHIFT_CATEGORIES.evening,
    SHIFT_CATEGORIES.night,
    SHIFT_CATEGORIES.general,
    SHIFT_CATEGORIES.overtime,
  ]);

  const openShifts = entries.filter((entry) => {
    const category = getShiftCategory(entry.shiftType);
    return workingCategories.has(category) && Number(entry.employeeCount ?? 0) === 0;
  }).length;

  const conflicts = entries.filter((entry) => entry.hasConflict).length;

  return {
    scheduledToday: todaySummary.scheduled,
    morningCount: todaySummary.morning,
    eveningCount: todaySummary.evening,
    nightCount: todaySummary.night,
    onLeave: todaySummary.leave,
    openShifts: todaySummary.openShifts || openShifts,
    conflicts: todaySummary.conflicts || conflicts,
  };
}

export function exportCalendarToCsv(entries, periodLabel) {
  const headers = ['Date', 'Team', 'Department', 'Shift Type', 'Employees', 'Conflict', 'Holiday', 'Status'];
  const rows = entries.map((entry) => [
    entry.date,
    entry.team ?? '',
    entry.department ?? '',
    entry.shiftType ?? '',
    entry.employeeCount ?? entry.employees?.length ?? 0,
    entry.hasConflict ? 'Yes' : 'No',
    entry.holidayName ?? '',
    entry.status ?? 'published',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  downloadBlob(csv, `shift-calendar-${periodLabel.replace(/\s+/g, '-').toLowerCase()}.csv`, 'text/csv;charset=utf-8;');
}

export function exportCalendarToExcel(entries, periodLabel) {
  const headers = ['Date', 'Team', 'Department', 'Shift Type', 'Employees', 'Conflict', 'Holiday', 'Status'];
  const rows = entries.map((entry) => [
    entry.date,
    entry.team ?? '',
    entry.department ?? '',
    entry.shiftType ?? '',
    entry.employeeCount ?? entry.employees?.length ?? 0,
    entry.hasConflict ? 'Yes' : 'No',
    entry.holidayName ?? '',
    entry.status ?? 'published',
  ]);

  const tsv = [headers, ...rows].map((row) => row.join('\t')).join('\n');
  downloadBlob(tsv, `shift-calendar-${periodLabel.replace(/\s+/g, '-').toLowerCase()}.xls`, 'application/vnd.ms-excel');
}

export function exportCalendarToPdf(entries, periodLabel, filters = {}) {
  const filterLines = Object.entries(filters)
    .filter(([, value]) => value && value !== 'All Teams' && value !== 'All Departments')
    .map(([key, value]) => `${key}: ${value}`)
    .join(' · ');

  const rows = entries.map((entry) => `
    <tr>
      <td>${entry.date}</td>
      <td>${entry.team ?? ''}</td>
      <td>${entry.department ?? ''}</td>
      <td>${entry.shiftType ?? ''}</td>
      <td>${entry.employeeCount ?? entry.employees?.length ?? 0}</td>
      <td>${entry.hasConflict ? 'Yes' : 'No'}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html><html><head><title>Shift Calendar ${periodLabel}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
      h1 { margin: 0 0 8px; font-size: 22px; }
      .meta { color: #6b7280; margin-bottom: 16px; font-size: 13px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
      th { background: #f3f4f6; }
    </style></head><body>
    <h1>Shift Calendar — ${periodLabel}</h1>
    <div class="meta">Generated: ${new Date().toLocaleString()}${filterLines ? `<br/>Filters: ${filterLines}` : ''}</div>
    <table><thead><tr><th>Date</th><th>Team</th><th>Department</th><th>Shift</th><th>Employees</th><th>Conflict</th></tr></thead>
    <tbody>${rows}</tbody></table></body></html>`;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function getEmployeeDisplayName(employee) {
  if (!employee) return 'Unknown';
  const fromName = employee.name?.trim() || employee.fullName?.trim();
  if (fromName) return fromName;
  const fromParts = [employee.firstName, employee.lastName].filter(Boolean).join(' ').trim();
  if (fromParts) return fromParts;
  return employee.employeeCode?.trim() || 'Unknown';
}

export function getDepartmentLabel(item) {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return item.name ?? item.Name ?? item.departmentName ?? item.DepartmentName ?? item.code ?? item.Code ?? '';
}

export function datesInRange(startDate, endDate) {
  if (!startDate || !endDate) return [];
  const dates = [];
  const cursor = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(end.getTime()) || end < cursor) return dates;
  while (cursor <= end) {
    dates.push(formatDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}
