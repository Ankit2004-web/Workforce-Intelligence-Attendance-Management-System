import {
  DEFAULT_ATTENDANCE_POLICY,
  DEFAULT_LEAVE_POLICY,
  DEFAULT_SECURITY_POLICY,
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_SSO_CONFIG,
  DEFAULT_TEAMS_CONFIG,
} from './mockSettingsData';

const FREQUENCY_TO_UI = {
  Immediate: 'immediate',
  Hourly: 'hourly',
  Daily: 'daily',
};

const FREQUENCY_TO_API = {
  immediate: 'Immediate',
  hourly: 'Hourly',
  daily: 'Daily',
};

function parseBool(value) {
  if (typeof value === 'boolean') return value;
  return String(value).toLowerCase() === 'true';
}

function settingsListToMap(settings = []) {
  return Object.fromEntries(
    settings.map((item) => [item.settingKey ?? item.SettingKey, item.settingValue ?? item.SettingValue]),
  );
}

function mapAttendanceFromApi(settings) {
  const map = settingsListToMap(settings);
  return {
    shiftStartTime: map['Attendance.ShiftStartTime'] ?? DEFAULT_ATTENDANCE_POLICY.shiftStartTime,
    gracePeriod: Number(map['Attendance.GracePeriodMinutes'] ?? DEFAULT_ATTENDANCE_POLICY.gracePeriod),
    lateArrivalThreshold: Number(map['Attendance.LateThresholdMinutes'] ?? DEFAULT_ATTENDANCE_POLICY.lateArrivalThreshold),
    halfDayThreshold: Number(map['Attendance.HalfDayThresholdHours'] ?? DEFAULT_ATTENDANCE_POLICY.halfDayThreshold),
    overtimeRules: map['Attendance.OvertimeRules'] ?? DEFAULT_ATTENDANCE_POLICY.overtimeRules,
  };
}

function mapSecurityFromApi(settings) {
  const map = settingsListToMap(settings);
  return {
    passwordExpiryDays: Number(map['Security.PasswordExpiryDays'] ?? DEFAULT_SECURITY_POLICY.passwordExpiryDays),
    minPasswordLength: Number(map['Security.MinPasswordLength'] ?? DEFAULT_SECURITY_POLICY.minPasswordLength),
    sessionTimeout: Number(map['Security.SessionTimeoutMinutes'] ?? DEFAULT_SECURITY_POLICY.sessionTimeout),
    mfaEnforcement: parseBool(map['Security.MfaEnforcement'] ?? DEFAULT_SECURITY_POLICY.mfaEnforcement),
  };
}

function mapNotificationsFromApi(settings) {
  const map = settingsListToMap(settings);
  const frequency = map['Notification.Frequency'] ?? 'Immediate';
  return {
    emailEnabled: parseBool(map['Notification.EmailEnabled'] ?? DEFAULT_NOTIFICATION_SETTINGS.emailEnabled),
    teamsEnabled: parseBool(map['Notification.TeamsEnabled'] ?? DEFAULT_NOTIFICATION_SETTINGS.teamsEnabled),
    inAppEnabled: parseBool(map['Notification.InAppEnabled'] ?? DEFAULT_NOTIFICATION_SETTINGS.inAppEnabled),
    frequency: FREQUENCY_TO_UI[frequency] ?? frequency.toLowerCase(),
  };
}

function mapSsoFromApi(settings) {
  const map = settingsListToMap(settings);
  const raw = map['Integration.SSO'];
  if (!raw) return { ...DEFAULT_SSO_CONFIG };
  try {
    const parsed = JSON.parse(raw);
    return {
      tenantId: parsed.tenantId ?? DEFAULT_SSO_CONFIG.tenantId,
      clientId: parsed.clientId ?? DEFAULT_SSO_CONFIG.clientId,
      redirectUri: parsed.redirectUri ?? DEFAULT_SSO_CONFIG.redirectUri,
      connected: parsed.connected ?? DEFAULT_SSO_CONFIG.connected,
      googleClientId: parsed.googleClientId ?? '',
      googleClientSecret: '',
      googleSecretSaved: Boolean(parsed.googleSecretSaved || parsed.googleClientSecret),
      microsoftClientSecret: '',
      microsoftSecretSaved: Boolean(parsed.microsoftSecretSaved || parsed.microsoftClientSecret),
    };
  } catch {
    return { ...DEFAULT_SSO_CONFIG };
  }
}

function mapTeamsFromApi(settings) {
  const map = settingsListToMap(settings);
  const raw = map['Integration.Teams'];
  if (!raw) return { ...DEFAULT_TEAMS_CONFIG };
  try {
    const parsed = JSON.parse(raw);
    return {
      appStatus: parsed.appStatus ?? DEFAULT_TEAMS_CONFIG.appStatus,
      webhookUrl: parsed.webhookUrl ?? DEFAULT_TEAMS_CONFIG.webhookUrl,
      notificationChannel: parsed.channel ?? parsed.notificationChannel ?? DEFAULT_TEAMS_CONFIG.notificationChannel,
    };
  } catch {
    return { ...DEFAULT_TEAMS_CONFIG };
  }
}

export function mapLeavePolicyFromApi(policy) {
  if (!policy) return { ...DEFAULT_LEAVE_POLICY };
  return {
    annualLeaveAllocation: Number(policy.annualLeaveDays ?? DEFAULT_LEAVE_POLICY.annualLeaveAllocation),
    sickLeaveAllocation: Number(policy.sickLeaveDays ?? DEFAULT_LEAVE_POLICY.sickLeaveAllocation),
    carryForwardRules: policy.carryForwardRules ?? DEFAULT_LEAVE_POLICY.carryForwardRules,
    leaveApprovalLevels: Number(policy.approvalLevels ?? DEFAULT_LEAVE_POLICY.leaveApprovalLevels),
    rules: (policy.rules ?? DEFAULT_LEAVE_POLICY.rules).map((rule, index) => ({
      leaveTypeCode: rule.leaveTypeCode,
      leaveTypeName: rule.leaveTypeName,
      maxDaysPerYear: rule.maxDaysPerYear ?? null,
      isActive: rule.isActive ?? true,
      displayOrder: rule.displayOrder ?? index + 1,
    })),
  };
}

export function mapSettingsGroupFromApi(group, settings) {
  switch (group) {
    case 'attendance':
      return mapAttendanceFromApi(settings);
    case 'security':
      return mapSecurityFromApi(settings);
    case 'notifications':
      return mapNotificationsFromApi(settings);
    case 'sso':
      return mapSsoFromApi(settings);
    case 'teams':
      return mapTeamsFromApi(settings);
    default:
      return null;
  }
}

export function mapAttendanceToBatch(attendance) {
  return {
    group: 'attendance',
    settings: [
      { settingKey: 'Attendance.ShiftStartTime', settingValue: String(attendance.shiftStartTime ?? ''), dataType: 'String' },
      { settingKey: 'Attendance.GracePeriodMinutes', settingValue: String(attendance.gracePeriod ?? 0), dataType: 'Number' },
      { settingKey: 'Attendance.LateThresholdMinutes', settingValue: String(attendance.lateArrivalThreshold ?? 0), dataType: 'Number' },
      { settingKey: 'Attendance.HalfDayThresholdHours', settingValue: String(attendance.halfDayThreshold ?? 0), dataType: 'Number' },
      { settingKey: 'Attendance.OvertimeRules', settingValue: String(attendance.overtimeRules ?? ''), dataType: 'String' },
    ],
  };
}

export function mapSecurityToBatch(security) {
  return {
    group: 'security',
    settings: [
      { settingKey: 'Security.PasswordExpiryDays', settingValue: String(security.passwordExpiryDays ?? 90), dataType: 'Number' },
      { settingKey: 'Security.MinPasswordLength', settingValue: String(security.minPasswordLength ?? 12), dataType: 'Number' },
      { settingKey: 'Security.SessionTimeoutMinutes', settingValue: String(security.sessionTimeout ?? 30), dataType: 'Number' },
      { settingKey: 'Security.MfaEnforcement', settingValue: String(Boolean(security.mfaEnforcement)), dataType: 'Boolean' },
    ],
  };
}

export function mapNotificationsToBatch(notifications) {
  return {
    group: 'notifications',
    settings: [
      { settingKey: 'Notification.EmailEnabled', settingValue: String(Boolean(notifications.emailEnabled)), dataType: 'Boolean' },
      { settingKey: 'Notification.TeamsEnabled', settingValue: String(Boolean(notifications.teamsEnabled)), dataType: 'Boolean' },
      { settingKey: 'Notification.InAppEnabled', settingValue: String(Boolean(notifications.inAppEnabled)), dataType: 'Boolean' },
      {
        settingKey: 'Notification.Frequency',
        settingValue: FREQUENCY_TO_API[notifications.frequency] ?? 'Immediate',
        dataType: 'String',
      },
    ],
  };
}

export function mapSsoToBatch(sso) {
  return {
    group: 'sso',
    settings: [
      {
        settingKey: 'Integration.SSO',
        settingValue: JSON.stringify({
          tenantId: sso.tenantId ?? '',
          clientId: sso.clientId ?? '',
          redirectUri: sso.redirectUri ?? '',
          connected: Boolean(sso.connected),
          googleClientId: sso.googleClientId ?? '',
          googleClientSecret: sso.googleClientSecret ?? '',
          googleSecretSaved: Boolean(sso.googleSecretSaved),
          microsoftClientSecret: sso.microsoftClientSecret ?? '',
          microsoftSecretSaved: Boolean(sso.microsoftSecretSaved),
        }),
        dataType: 'Json',
      },
    ],
  };
}

export function mapTeamsToBatch(teams) {
  return {
    group: 'teams',
    settings: [
      {
        settingKey: 'Integration.Teams',
        settingValue: JSON.stringify({
          webhookUrl: teams.webhookUrl ?? '',
          channel: teams.notificationChannel ?? '',
          appStatus: teams.appStatus ?? 'disconnected',
        }),
        dataType: 'Json',
      },
    ],
  };
}

export function mapLeavePolicyToApi(leavePolicy) {
  return {
    annualLeaveDays: Number(leavePolicy.annualLeaveAllocation ?? 0),
    sickLeaveDays: Number(leavePolicy.sickLeaveAllocation ?? 0),
    carryForwardMaxDays: 5,
    carryForwardRules: leavePolicy.carryForwardRules ?? '',
    approvalLevels: Number(leavePolicy.leaveApprovalLevels ?? 2),
    rules: (leavePolicy.rules ?? []).map((rule, index) => ({
      leaveTypeCode: rule.leaveTypeCode,
      leaveTypeName: rule.leaveTypeName,
      maxDaysPerYear: rule.maxDaysPerYear,
      isActive: rule.isActive ?? true,
      displayOrder: rule.displayOrder ?? index + 1,
    })),
  };
}

export function mapSettingsGroupToBatch(group, values) {
  switch (group) {
    case 'attendance':
      return mapAttendanceToBatch(values);
    case 'security':
      return mapSecurityToBatch(values);
    case 'notifications':
      return mapNotificationsToBatch(values);
    case 'sso':
      return mapSsoToBatch(values);
    case 'teams':
      return mapTeamsToBatch(values);
    default:
      return { group, settings: [] };
  }
}
