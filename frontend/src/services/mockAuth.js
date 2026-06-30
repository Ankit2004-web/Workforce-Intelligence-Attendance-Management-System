/** Demo credentials shown on login pages (matches WFIMS seed admin user). */
export const LOGIN_DEMO_HINT = {
  username: 'Ankit.Biswas@nmrk.com',
  password: 'Admin@123',
};

/** Legacy portal account metadata used outside login demo hints. */
export const PORTAL_ACCOUNTS = {
  admin: {
    username: 'admin',
    password: 'Admin@123',
    role: 'Admin',
    roleCode: 'admin',
    name: 'System Admin',
    dashboard: '/dashboard/admin',
  },
  hr: {
    username: 'hr',
    password: 'Hr@123',
    role: 'HR',
    roleCode: 'hr',
    name: 'HR User',
    dashboard: '/dashboard/hr',
  },
  manager: {
    username: 'manager',
    password: 'Manager@123',
    role: 'Manager',
    roleCode: 'manager',
    name: 'Manager User',
    dashboard: '/dashboard/manager',
  },
  employee: {
    username: 'employee',
    password: 'Employee@123',
    role: 'Employee',
    roleCode: 'employee',
    name: 'Employee User',
    dashboard: '/dashboard/employee',
  },
};

export {
  AUTH_SESSION_KEY,
  getAuthSession,
  saveAuthSession,
  clearAuthSession,
  saveRememberedUsername,
  getRememberedUsername,
  clearRememberedUsername,
  isAuthenticated,
} from './authSession';

/** Password reset is not yet connected to the API. */
export function mockSendResetLink(email) {
  return Promise.resolve({ email: email.trim(), sentAt: new Date().toISOString() });
}

export function mockResetPassword() {
  return Promise.resolve({ success: true, updatedAt: new Date().toISOString() });
}

/** @deprecated Use PORTAL_ACCOUNTS.admin */
export const DEMO_USER = PORTAL_ACCOUNTS.admin;

export {
  saveRememberedUsername as saveRememberedEmail,
  getRememberedUsername as getRememberedEmail,
  clearRememberedUsername as clearRememberedEmail,
} from './authSession';
