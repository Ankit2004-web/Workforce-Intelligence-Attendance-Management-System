import {
  DEFAULT_PREFERENCES,
  clonePreferences,
} from '../services/mockNotificationData';

export const LEAVE_UPDATED_EVENT = 'wfm:leave-updated';

export function notifyLeaveUpdated() {
  window.dispatchEvent(new CustomEvent(LEAVE_UPDATED_EVENT));
}

export function mapEmployeeFromApi(dto) {
  return {
    id: dto.publicId,
    publicId: dto.publicId,
    employeeCode: dto.employeeCode,
    firstName: dto.firstName,
    lastName: dto.lastName,
    name: dto.fullName
      ?? dto.FullName
      ?? [dto.firstName ?? dto.FirstName, dto.lastName ?? dto.LastName].filter(Boolean).join(' ').trim(),
    email: dto.email,
    phone: dto.phone ?? '',
    gender: dto.gender ?? '',
    department: dto.departmentName,
    departmentPublicId: dto.departmentPublicId,
    manager: dto.managerName ?? '—',
    managerName: dto.managerName,
    locationName: dto.locationName,
    locationPublicId: dto.locationPublicId ?? dto.LocationPublicId ?? null,
    joiningDate: dto.joiningDate,
    status: dto.employmentStatus,
    employmentType: dto.employmentType,
    workingShift: dto.workingShiftDisplay ?? '—',
    workingShiftTemplatePublicId: dto.workingShiftTemplatePublicId,
    jobTitle: dto.jobTitle ?? '',
    profilePictureUrl: dto.profilePictureUrl ?? dto.ProfilePictureUrl ?? null,
    portalRoleCode: dto.portalRoleCode ?? null,
    username: dto.username ?? null,
    directReports: [],
    activity: [],
  };
}

export function mapLeaveRequestFromApi(dto) {
  return {
    id: dto.publicId,
    publicId: dto.publicId,
    employeePublicId: dto.employeePublicId,
    employeeName: dto.employeeName ?? dto.EmployeeName ?? '',
    employeeCode: dto.employeeCode ?? dto.EmployeeCode ?? '',
    department: dto.departmentName ?? dto.department ?? dto.DepartmentName ?? '',
    leaveType: dto.leaveTypeName,
    leaveTypeCode: dto.leaveTypeCode ?? dto.leaveTypeName,
    fromDate: dto.startDate,
    toDate: dto.endDate,
    days: dto.totalDays,
    status: dto.status,
    appliedDate: dto.submittedAt?.slice?.(0, 10) ?? dto.submittedAt,
    reason: dto.reason ?? '',
    approvedByName: dto.approvedByName,
  };
}

export function mapLeaveBalanceFromApi(dto) {
  return {
    code: dto.leaveTypeCode,
    label: dto.leaveTypeName,
    available: dto.availableDays,
    used: dto.usedDays,
    total: dto.entitledDays + dto.carriedForwardDays,
    pending: dto.pendingDays,
    color: 'primary',
  };
}

export function mapAttendanceFromApi(dto) {
  const source = dto.source ?? dto.raw?.source ?? 'Web Portal';
  const dateValue = dto.attendanceDate ?? dto.date;
  const date = dateValue ? String(dateValue).slice(0, 10) : '—';

  return {
    id: dto.publicId ?? `${dto.employeePublicId}-${date}`,
    publicId: dto.publicId,
    employeePublicId: dto.employeePublicId,
    employeeName: dto.employeeName ?? '—',
    date,
    checkIn: formatTimeFromIso(dto.checkInTime),
    checkOut: formatTimeFromIso(dto.checkOutTime),
    workHours: minutesToHoursLabel(dto.workMinutes),
    breakHours: minutesToHoursLabel(dto.breakMinutes ?? 0),
    status: dto.status,
    source: formatAttendanceSource(source),
    shift: dto.shiftName ?? '—',
    raw: dto,
  };
}

function formatAttendanceSource(value) {
  if (!value) return 'Web Portal';
  const normalized = String(value).trim().toLowerCase().replace(/_/g, ' ');
  const map = {
    web: 'Web Portal',
    'web portal': 'Web Portal',
    mobile: 'Mobile App',
    'mobile app': 'Mobile App',
    biometric: 'Biometric',
    manual: 'Manual Entry',
    'manual entry': 'Manual Entry',
    system: 'System',
  };
  return map[normalized] ?? String(value).replace(/_/g, ' ');
}

function formatTimeFromIso(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function minutesToHoursLabel(minutes) {
  const total = Math.max(0, Number(minutes) || 0);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${hours}h ${mins}m`;
}

export function mapShiftFromApi(dto) {
  const label = `${dto.templateName} (${dto.startTime} - ${dto.endTime})`;
  return {
    publicId: dto.publicId,
    id: dto.publicId,
    code: dto.templateCode,
    label,
    name: dto.templateName,
    templateName: dto.templateName,
    startTime: dto.startTime,
    endTime: dto.endTime,
    start: dto.startTime,
    end: dto.endTime,
  };
}

function normalizeStatus(value) {
  const normalized = String(value ?? '').trim().toLowerCase().replace(/[\s_-]/g, '');
  if (normalized === 'inapp') return 'in-app';
  return normalized;
}

function toTitleCase(value, fallback = '—') {
  if (!value) return fallback;
  const text = String(value).replace(/[_-]/g, ' ');
  if (text.length <= 3 && text === text.toUpperCase()) return text;
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function mapUserFromApi(dto) {
  const fullName =
    dto.fullName
    ?? `${dto.firstName ?? ''} ${dto.lastName ?? ''}`.trim()
    ?? dto.username
    ?? '—';
  const roleName = dto.roleName ?? dto.primaryRoleName ?? dto.role ?? dto.roles?.[0] ?? 'Employee';
  const roleId = dto.roleCode ?? dto.primaryRoleCode ?? (dto.roles?.[0] ?? roleName).toLowerCase();
  const status = normalizeStatus(dto.status ?? dto.accountStatus ?? 'active');

  return {
    id: dto.publicId ?? dto.id ?? dto.userPublicId ?? dto.employeePublicId,
    publicId: dto.publicId ?? dto.id ?? dto.userPublicId ?? dto.employeePublicId,
    userPublicId: dto.userPublicId ?? dto.publicId ?? dto.id,
    name: fullName,
    username: dto.username ?? dto.email ?? '—',
    email: dto.email ?? '—',
    role: toTitleCase(roleName, 'Employee'),
    roleId,
    status: status || 'active',
    department: dto.departmentName ?? dto.department ?? '—',
    phone: dto.phone ?? '—',
    lastLogin: dto.lastLoginAt ?? dto.lastLogin ?? null,
    createdAt: dto.createdAt?.slice?.(0, 10) ?? dto.createdDate ?? '—',
    activityLog: dto.activityLog ?? [],
  };
}

export function mapRoleFromApi(dto) {
  return {
    id: dto.publicId ?? dto.roleCode ?? dto.id ?? dto.name?.toLowerCase?.(),
    roleCode: dto.roleCode ?? dto.id,
    name: dto.roleName ?? dto.name ?? 'Role',
    description: dto.description ?? 'No description available.',
    userCount: dto.assignedUserCount ?? dto.userCount ?? 0,
    isSystem: dto.isSystemRole ?? dto.isSystem ?? false,
    color: dto.color ?? '#1F6FEB',
  };
}

export function mapRolePermissionFromApi(dto) {
  return {
    module: dto.moduleName ?? dto.module ?? dto.resource ?? 'General',
    permissions: dto.permissions ?? dto.actions ?? [],
  };
}

export function mapNotificationFromApi(dto) {
  const status = normalizeStatus(dto.status ?? dto.readStatus ?? 'unread') || 'unread';
  const channel = normalizeStatus(dto.channel ?? dto.deliveryChannel ?? 'in-app') || 'in-app';
  const category = normalizeStatus(dto.category ?? dto.moduleCode ?? dto.module ?? 'system') || 'system';

  return {
    id: dto.publicId ?? dto.id,
    title: dto.title ?? dto.subject ?? 'Notification',
    message: dto.message ?? dto.body ?? '',
    module: dto.module ?? toTitleCase(category, 'System'),
    moduleRoute: dto.moduleRoute ?? null,
    type: dto.type ?? dto.notificationType ?? dto.title ?? 'Update',
    category,
    channel,
    status,
    isActionItem: Boolean(dto.isActionItem ?? dto.IsActionItem),
    timestamp: dto.createdAt ?? dto.timestamp ?? new Date().toISOString(),
  };
}

function applyFlatPreferencesToDefaults(flatList) {
  const merged = clonePreferences(DEFAULT_PREFERENCES);
  const byKey = new Map(
    flatList.map((entry) => {
      const key = String(
        entry.preferenceKey ?? entry.PreferenceKey ?? entry.id ?? entry.key ?? '',
      ).toLowerCase();
      return [key, entry];
    }),
  );

  Object.keys(merged).forEach((section) => {
    merged[section].items = merged[section].items.map((item) => {
      const saved = byKey.get(String(item.id).toLowerCase());
      if (!saved) return item;
      return {
        ...item,
        inApp: Boolean(
          saved.inAppEnabled ?? saved.inApp ?? saved.in_app ?? item.inApp,
        ),
        email: Boolean(saved.emailEnabled ?? saved.email ?? item.email),
        teams: Boolean(saved.teamsEnabled ?? saved.teams ?? item.teams),
      };
    });
  });

  return merged;
}

export function mapNotificationPreferencesFromApi(dto) {
  if (!dto || typeof dto !== 'object') return clonePreferences(DEFAULT_PREFERENCES);

  const flatList = Array.isArray(dto.preferences)
    ? dto.preferences
    : Array.isArray(dto)
      ? dto
      : null;

  if (flatList) {
    return applyFlatPreferencesToDefaults(flatList);
  }

  const hasSectionItems = Object.values(dto).some((section) =>
    Array.isArray(section?.items),
  );
  if (!hasSectionItems) {
    return clonePreferences(DEFAULT_PREFERENCES);
  }

  return Object.entries(dto).reduce((acc, [sectionKey, sectionValue]) => {
    const items = Array.isArray(sectionValue?.items) ? sectionValue.items : [];
    acc[sectionKey] = {
      title: sectionValue?.title ?? toTitleCase(sectionKey, sectionKey),
      items: items.map((item) => ({
        id: item.id ?? item.key ?? item.preferenceKey,
        label: item.label ?? item.name ?? item.id ?? 'Preference',
        inApp: Boolean(item.inApp ?? item.in_app ?? item.inAppEnabled ?? item.app),
        email: Boolean(item.email ?? item.emailEnabled),
        teams: Boolean(item.teams ?? item.msTeams ?? item.teamsEnabled),
      })),
    };
    return acc;
  }, {});
}

export function mapNotificationPreferencesToApi(uiPreferences) {
  const preferences = [];

  Object.values(uiPreferences ?? {}).forEach((section) => {
    (section?.items ?? []).forEach((item) => {
      if (!item?.id) return;
      preferences.push({
        preferenceKey: item.id,
        inAppEnabled: Boolean(item.inApp),
        emailEnabled: Boolean(item.email),
        teamsEnabled: Boolean(item.teams),
        frequency: 'Immediate',
      });
    });
  });

  return { preferences };
}

export function mapAttendanceCorrectionFromApi(dto) {
  return {
    id: dto.publicId ?? dto.id,
    employeeName: dto.employeeName ?? dto.requestedByName ?? 'Unknown',
    employeeCode: dto.employeeCode ?? dto.requestedByCode ?? '—',
    department: dto.departmentName ?? dto.department ?? '—',
    attendanceDate: dto.attendanceDate ?? dto.date ?? '—',
    requestedChange: dto.requestedChange ?? dto.changeSummary ?? dto.requestType ?? 'Correction',
    status: toTitleCase(dto.status ?? 'Pending', 'Pending'),
    reason: dto.reason ?? dto.requestReason ?? '—',
    checkIn: dto.currentCheckIn ?? formatTimeFromIso(dto.checkInTime),
    checkOut: dto.currentCheckOut ?? formatTimeFromIso(dto.checkOutTime),
    workHours: dto.currentWorkHours ?? minutesToHoursLabel(dto.workMinutes),
    breakHours: dto.currentBreakHours ?? minutesToHoursLabel(dto.breakMinutes),
    submittedAt: dto.submittedAt ?? dto.createdAt ?? '—',
    rejectReason: dto.rejectReason ?? dto.rejectionReason ?? '',
    raw: dto,
  };
}

export function mapShiftTemplateCardFromApi(dto) {
  const start = dto.startTime ?? '—';
  const end = dto.endTime ?? '—';
  return {
    id: dto.publicId ?? dto.id,
    name: dto.templateName ?? dto.name ?? 'Shift',
    time: `${start} – ${end}`,
    start,
    end,
    color: dto.colorKey ?? 'general',
  };
}

export function mapShiftAssignmentFromApi(dto) {
  return {
    id: dto.employeePublicId ?? dto.assignmentPublicId ?? dto.id,
    employeeCode: dto.employeeCode ?? '—',
    name: dto.employeeName ?? 'Unknown',
    department: dto.departmentName ?? dto.department ?? '—',
    team: dto.teamName ?? dto.team ?? 'All Teams',
    currentShift: dto.currentShiftName ?? dto.shiftName ?? '—',
    newShift: dto.newShiftName ?? '',
    employeePublicId: dto.employeePublicId,
  };
}

export function mapShiftCalendarEntryFromApi(dto) {
  return {
    date: String(dto.date ?? dto.shiftDate).slice(0, 10),
    employeePublicId: dto.employeePublicId,
    employeeName: dto.employeeName ?? '',
    employeeCode: dto.employeeCode ?? '',
    shiftPublicId: dto.shiftPublicId,
    shiftType: dto.shiftTemplateName ?? dto.shiftName ?? dto.shiftType ?? 'General Shift',
    team: dto.teamName ?? dto.team ?? 'All Teams',
    department: dto.departmentName ?? dto.department ?? 'All Departments',
    employeeCount: dto.employeeCount ?? 1,
    hasConflict: Boolean(dto.hasConflict ?? dto.conflict),
    holidayName: dto.holidayName ?? null,
  };
}
