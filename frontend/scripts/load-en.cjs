/**
 * Shared English key loader for locale generation scripts.
 */
const fs = require('fs');
const path = require('path');

const stringsDir = path.join(__dirname, '../src/i18n/strings');

function loadEnFromStrings() {
  const en = {};
  if (!fs.existsSync(stringsDir)) return en;

  for (const file of fs.readdirSync(stringsDir).filter((f) => f.endsWith('.en.js'))) {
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
  'nav.shifts': 'Shifts',
  'nav.notifications': 'Notifications',
  'nav.reports': 'Reports',
  'nav.administration': 'Administration',
  'nav.settings': 'Settings',
  'nav.attendanceDisabled': 'Attendance is disabled while you are on approved leave',

  'header.greetingMorning': 'Good Morning',
  'header.greetingAfternoon': 'Good Afternoon',
  'header.greetingEvening': 'Good Evening',
  'header.greetingSubtitle': "Here's what's happening in your organization today.",
  'header.defaultName': 'there',

  'dashboard.systemHealth': 'System Health',
  'dashboard.systemHealthHealthy': 'Healthy',
  'dashboard.systemHealthDegraded': 'Degraded',
  'dashboard.systemHealthDown': 'Down',
  'dashboard.lastSync': 'Last Sync',
  'dashboard.lastSyncJustNow': 'Just now',
  'dashboard.lastSyncOneMin': '1 min ago',
  'dashboard.lastSyncMins': '{count} mins ago',

  'hero.ariaLabel': 'Dashboard welcome',
  'hero.welcomeLine': 'Welcome back to Workforce Intelligence.',
  'hero.overviewLine': "Here's a real-time overview of your organization.",
  'hero.statEmployees': 'Employees',
  'hero.statPresent': 'Present',
  'hero.statLeave': 'Leave',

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
  'page.shiftCalendar': 'Shift Calendar',
  'page.shiftAssignment': 'Shift Assignment',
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
  'profile.security.noLoginActivity': 'No recent login activity recorded.',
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
  'profile.pictureTitle': 'Profile Picture',
  'profile.pictureHint': 'Upload a professional photo for your profile. JPG, PNG, or WebP up to 2 MB.',
  'profile.uploadPhoto': 'Upload Photo',
  'profile.changePhoto': 'Change Photo',
  'profile.removePhoto': 'Remove Photo',
  'profile.uploadAriaLabel': 'Upload profile picture',
  'profile.imageTypeError': 'Please upload a JPG, PNG, or WebP image.',
  'profile.imageSizeError': 'Image must be 2 MB or smaller.',
  'profile.imageReadError': 'Unable to read the selected image. Please try again.',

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

function loadEn() {
  return { ...enBase, ...loadEnFromStrings() };
}

module.exports = { loadEn, enBase, loadEnFromStrings };
