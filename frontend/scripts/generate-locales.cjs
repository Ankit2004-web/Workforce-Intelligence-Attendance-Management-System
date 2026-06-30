/**
 * Generates locale files from English keys + translation maps.
 * Run: node scripts/generate-locales.cjs
 */
const fs = require('fs');
const path = require('path');

const stringsDir = path.join(__dirname, '../src/i18n/strings');
const localesDir = path.join(__dirname, '../src/i18n/locales');

function loadEn() {
  const files = fs.readdirSync(stringsDir).filter((f) => f.endsWith('.en.js'));
  const en = {};
  for (const file of files) {
    const content = fs.readFileSync(path.join(stringsDir, file), 'utf8');
    const re = /'([^']+)':\s*'((?:\\'|[^'])*)'/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      en[m[1]] = m[2].replace(/\\'/g, "'");
    }
  }
  return en;
}

const enBase = {
  'nav.dashboard': 'Dashboard',
  'nav.employees': 'Employees',
  'nav.attendance': 'Attendance',
  'nav.leave': 'Leave',
  'nav.notifications': 'Notifications',
  'nav.reports': 'Reports',
  'nav.administration': 'Administration',
  'nav.settings': 'Settings',
  'nav.attendanceDisabled': 'Attendance is disabled while you are on approved leave',
  'settingsNav.profile': 'Profile',
  'settingsNav.emailTeams': 'Email & Teams Alerts',
  'settingsNav.system': 'System Configuration',
  'page.dashboard': 'Dashboard',
  'page.dashboardEmployee': 'Employee Dashboard',
  'page.dashboardManager': 'Manager Dashboard',
  'page.dashboardHr': 'HR Dashboard',
  'page.dashboardAdmin': 'Admin Dashboard',
  'page.employees': 'Employee Management',
  'page.employeesAdd': 'Add Employee',
  'page.employeesEdit': 'Edit Employee',
  'page.employeesDetails': 'Employee Details',
  'page.attendanceToday': "Today's Attendance",
  'page.attendanceHistory': 'Attendance History',
  'page.attendanceApproval': 'Attendance Approval',
  'page.leave': 'Leave Management',
  'page.leaveApply': 'Apply Leave',
  'page.leaveHistory': 'Leave History',
  'page.leaveApproval': 'Leave Approval',
  'page.notifications': 'Notification Center',
  'page.notificationPreferences': 'Notification Preferences',
  'page.reports': 'Reports & Analytics',
  'page.reportsAttendance': 'Attendance Report',
  'page.reportsLeave': 'Leave Analytics',
  'page.reportsAnalytics': 'Workforce Intelligence Analytics',
  'page.users': 'User Management',
  'page.roles': 'Role Management',
  'page.permissions': 'Permissions Matrix',
  'page.settings': 'Settings',
  'page.settingsProfile': 'Profile Settings',
  'page.settingsSystem': 'System Configuration',
  'page.success': 'Success',
  'page.default': 'Workforce Intelligence',
  'profile.title': 'Profile Settings',
  'profile.subtitle': 'Manage your personal information, security, and preferences',
  'profile.tab.personal': 'Personal Information',
  'profile.tab.security': 'Security',
  'profile.tab.preferences': 'Preferences',
  'profile.personal.title': 'Personal Information',
  'profile.personal.description': 'Update your profile details visible to the organization.',
  'profile.firstName': 'First Name',
  'profile.lastName': 'Last Name',
  'profile.email': 'Email',
  'profile.phone': 'Phone',
  'profile.employeeId': 'Employee ID',
  'profile.department': 'Department',
  'profile.security.passwordTitle': 'Change Password',
  'profile.security.passwordDescription': 'Update your account password. Minimum 8 characters required.',
  'profile.security.currentPassword': 'Current Password',
  'profile.security.newPassword': 'New Password',
  'profile.security.confirmPassword': 'Confirm Password',
  'profile.security.updatePassword': 'Update Password',
  'profile.security.twoFactorTitle': 'Two-Factor Authentication',
  'profile.security.twoFactorDescription': 'Add an extra layer of security to your account.',
  'profile.security.twoFactorLabel': 'Enable Two-Factor Authentication',
  'profile.security.twoFactorHint': 'Require a verification code when signing in',
  'profile.security.loginActivityTitle': 'Login Activity',
  'profile.security.loginActivityDescription': 'Recent sign-in attempts on your account.',
  'profile.security.loginFailed': 'Failed',
  'profile.preferences.title': 'Preferences',
  'profile.preferences.description': 'Customize your application experience.',
  'profile.preferences.theme': 'Theme Selection',
  'profile.preferences.language': 'Language Selection',
  'profile.preferences.timezone': 'Time Zone',
  'profile.preferences.notificationsTitle': 'Notification Preferences',
  'profile.preferences.emailNotifications': 'Email Notifications',
  'profile.preferences.pushNotifications': 'In-App Notifications',
  'profile.preferences.weeklyDigest': 'Weekly Digest',
  'profile.preferences.weeklyDigestHint': 'Receive a weekly summary of activity',
  'profile.loading': 'Loading profile...',
  'profile.saveSuccess': 'Profile saved successfully.',
  'profile.fixFields': 'Please fix the highlighted fields before saving.',
  'profile.loadError': 'Unable to load profile.',
  'profile.saveError': 'Unable to save profile.',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System Default',
  'common.saveChanges': 'Save Changes',
  'common.reset': 'Reset',
  'common.saving': 'Saving…',
  'common.unsavedChanges': 'You have unsaved changes',
  'common.closeNav': 'Close navigation',
  'common.openProfile': 'Open profile settings',
};

const en = { ...enBase, ...loadEn() };

// Load existing locale partials from translations backup
const existingHi = require('../src/i18n/locales/existing/hi-IN.partial.cjs');
const existingTa = require('../src/i18n/locales/existing/ta-IN.partial.cjs');
const existingTe = require('../src/i18n/locales/existing/te-IN.partial.cjs');
const bnMap = require('../src/i18n/locales/existing/bn-IN.full.cjs');

function buildLocale(map, existingPartial = {}) {
  const result = {};
  for (const key of Object.keys(en)) {
    result[key] = map[key] ?? existingPartial[key] ?? map._translate?.(key, en[key]) ?? null;
  }
  return result;
}

function writeLocale(code, data) {
  const missing = Object.entries(data).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    console.warn(`${code}: ${missing.length} missing keys (first 5):`, missing.slice(0, 5));
    for (const k of missing) data[k] = en[k];
  }
  const lines = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  const content = `export default {\n${lines}\n};\n`;
  fs.mkdirSync(localesDir, { recursive: true });
  fs.writeFileSync(path.join(localesDir, `${code}.js`), content, 'utf8');
  console.log(`Wrote ${code}.js (${Object.keys(data).length} keys)`);
}

writeLocale('bn-IN', buildLocale(bnMap));
writeLocale('hi-IN', buildLocale(require('../src/i18n/locales/existing/hi-IN.extra.cjs'), existingHi));
writeLocale('ta-IN', buildLocale(require('../src/i18n/locales/existing/ta-IN.extra.cjs'), existingTa));
writeLocale('te-IN', buildLocale(require('../src/i18n/locales/existing/te-IN.extra.cjs'), existingTe));
