export const MOCK_PROFILE = {
  firstName: 'Ankit',
  lastName: 'Biswas',
  email: 'Ankit.Biswas@nmrk.com',
  phone: '+91 98765 43210',
  employeeId: 'EMP-1000',
  department: 'Technology',
  theme: 'light',
  language: 'en-IN',
  timezone: 'Asia/Kolkata',
  emailNotifications: true,
  pushNotifications: true,
  weeklyDigest: false,
  profilePictureUrl: null,
};

export const MOCK_SECURITY = {
  twoFactorEnabled: true,
  loginActivity: [
    { device: 'Windows · Chrome', location: 'Bengaluru, India', timestamp: '2026-06-02T09:15:00', status: 'success' },
    { device: 'Android · Chrome', location: 'Bengaluru, India', timestamp: '2026-06-01T18:30:00', status: 'success' },
    { device: 'Windows · Edge', location: 'Hyderabad, India', timestamp: '2026-05-28T08:05:00', status: 'failed' },
  ],
};

export const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System Default' },
];

export const LANGUAGE_OPTIONS = [
  { value: 'en-IN', label: 'English (India)' },
  { value: 'bn-IN', label: 'Bengali (বাংলা)' },
  { value: 'hi-IN', label: 'Hindi' },
  { value: 'ta-IN', label: 'Tamil' },
  { value: 'te-IN', label: 'Telugu' },
];

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'IST' },
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'EST' },
];

export const DEPARTMENT_OPTIONS = [
  'Technology', 'Graphics', 'Human Resources', 'Finance', 'Operations', 'Sales', 'Marketing',
];

export const DEFAULT_ATTENDANCE_POLICY = {
  shiftStartTime: '09:00',
  gracePeriod: 15,
  lateArrivalThreshold: 30,
  halfDayThreshold: 4,
  overtimeRules: 'Time and a half after 8 hours daily; double time after 12 hours.',
};

export const DEFAULT_LEAVE_POLICY = {
  annualLeaveAllocation: 15,
  sickLeaveAllocation: 9,
  carryForwardRules: 'Casual 0.75/mo (max 9/yr), Earned 1.25/mo (max 15/yr), Sick 0.75/mo (max 9/yr). Floater 2/yr (max 1 per 6 months). Bereavement & Paternity: 5 days each.',
  leaveApprovalLevels: 2,
  rules: [
    { leaveTypeCode: 'CASUAL', leaveTypeName: 'Casual Leave', maxDaysPerYear: 9, isActive: true, displayOrder: 1 },
    { leaveTypeCode: 'EARNED', leaveTypeName: 'Earned Leave', maxDaysPerYear: 15, isActive: true, displayOrder: 2 },
    { leaveTypeCode: 'SICK', leaveTypeName: 'Sick Leave', maxDaysPerYear: 9, isActive: true, displayOrder: 3 },
    { leaveTypeCode: 'FLOATER', leaveTypeName: 'Floater Holiday', maxDaysPerYear: 2, isActive: true, displayOrder: 4 },
    { leaveTypeCode: 'BEREAVEMENT', leaveTypeName: 'Bereavement Leave', maxDaysPerYear: 5, isActive: true, displayOrder: 5 },
    { leaveTypeCode: 'PATERNITY', leaveTypeName: 'Paternity Leave', maxDaysPerYear: 5, isActive: true, displayOrder: 6 },
  ],
};

export const DEFAULT_SECURITY_POLICY = {
  passwordExpiryDays: 90,
  minPasswordLength: 12,
  mfaEnforcement: true,
  sessionTimeout: 30,
};

export const DEFAULT_NOTIFICATION_SETTINGS = {
  emailEnabled: true,
  teamsEnabled: true,
  inAppEnabled: true,
  frequency: 'immediate',
};

export const DEFAULT_SSO_CONFIG = {
  tenantId: 'common',
  clientId: '',
  redirectUri: 'http://localhost:5173/auth/microsoft/callback',
  connected: false,
  microsoftClientSecret: '',
  microsoftSecretSaved: false,
  googleClientId: '',
  googleClientSecret: '',
  googleSecretSaved: false,
};

export const DEFAULT_TEAMS_CONFIG = {
  appStatus: 'connected',
  webhookUrl: 'https://outlook.office.com/webhook/abc123/workforce-notifications',
  notificationChannel: '#workforce-alerts',
};

export const NOTIFICATION_FREQUENCY_OPTIONS = [
  { value: 'immediate', labelKey: 'settings.freq.immediate' },
  { value: 'hourly', labelKey: 'settings.freq.hourly' },
  { value: 'daily', labelKey: 'settings.freq.daily' },
];

export const SUCCESS_MESSAGES = {
  'profile-saved': {
    title: 'Profile Saved',
    message: 'Your profile settings have been updated successfully.',
  },
  'settings-published': {
    title: 'Settings Published',
    message: 'System configuration has been published and is now active.',
  },
  'configuration-updated': {
    title: 'Configuration Updated',
    message: 'Your configuration changes have been saved successfully.',
  },
  'policy-draft-saved': {
    title: 'Draft Saved',
    message: 'Policy draft has been saved. Publish when ready to apply changes.',
  },
  'security-saved': {
    title: 'Security Policy Saved',
    message: 'Security settings have been updated successfully.',
  },
  'teams-connected': {
    title: 'Connection Successful',
    message: 'Microsoft Teams integration test completed successfully.',
  },
};

export function cloneSettings(obj) {
  return JSON.parse(JSON.stringify(obj));
}
