export const DEPARTMENTS = [
  'IT',
  'Graphics',
  'Engineering',
  'Sales',
  'Marketing',
  'Operations',
  'HR',
  'Finance',
];

export const EMPLOYMENT_STATUSES = ['Active', 'Inactive', 'On Leave', 'Probation'];

export const EMPLOYMENT_TYPES = ['Intern', 'Full-Time', 'Contractor'];

export const DEPARTMENT_DEFAULT_SHIFTS = {
  IT: 'General Shift (09:00 AM – 06:00 PM)',
  Engineering: 'General Shift (09:00 AM – 06:00 PM)',
  Graphics: 'General Shift (03:00 PM – 12:00 AM)',
};

export function getDefaultWorkingShift(department) {
  return DEPARTMENT_DEFAULT_SHIFTS[department] ?? 'General Shift (10:00 AM – 07:00 PM)';
}

export const WORKING_SHIFTS = [
  { id: 'general', label: 'General Shift (10:00 AM – 07:00 PM)' },
  { id: 'general-it', label: 'General Shift — IT (09:00 AM – 06:00 PM)' },
  { id: 'general-engineering', label: 'General Shift — Engineering (09:00 AM – 06:00 PM)' },
  { id: 'general-graphics', label: 'General Shift — Graphics (03:00 PM – 12:00 AM)' },
  { id: 'morning', label: 'Morning Shift (09:00 AM – 06:00 PM)' },
  { id: 'evening', label: 'Evening Shift (02:00 PM – 11:00 PM)' },
  { id: 'night', label: 'Night Shift (10:00 PM – 07:00 AM)' },
];

export const ROLES = ['Employee', 'Manager', 'HR', 'Admin'];

const managers = {
  'mgr-001': { id: 'mgr-001', name: 'Rajesh Kumar', email: 'rajesh.kumar@nmrk.com', title: 'Engineering Director' },
  'mgr-002': { id: 'mgr-002', name: 'Anita Desai', email: 'anita.desai@nmrk.com', title: 'Sales Manager' },
  'mgr-003': { id: 'mgr-003', name: 'Rohit Malhotra', email: 'rohit.malhotra@nmrk.com', title: 'HR Director' },
};

export const MOCK_EMPLOYEES = [
  {
    id: 'emp-000',
    employeeCode: 'EMP001',
    firstName: 'Ankit',
    lastName: 'Biswas',
    name: 'Ankit Biswas',
    email: 'Ankit.Biswas@nmrk.com',
    phone: '+91 98765 43210',
    dateOfBirth: '1985-01-10',
    department: 'IT',
    managerId: null,
    manager: '—',
    joiningDate: '2020-01-01',
    status: 'Active',
    employmentType: 'Full-Time',
    workingShift: 'General Shift (09:00 AM – 06:00 PM)',
    username: 'abiswas',
    role: 'Admin',
    accountStatus: 'Enabled',
    attendanceRate: 99,
    leaveBalance: { annual: 15, sick: 8, personal: 4 },
    directReports: ['emp-001', 'emp-002'],
    activity: [],
  },
  {
    id: 'emp-001',
    employeeCode: 'EMP-1001',
    firstName: 'Neha',
    lastName: 'Gupta',
    name: 'Neha Gupta',
    email: 'neha.gupta@nmrk.com',
    phone: '+91 98765 43200',
    dateOfBirth: '1990-03-15',
    department: 'Engineering',
    managerId: 'mgr-001',
    manager: 'Rajesh Kumar',
    joiningDate: '2021-06-01',
    status: 'Active',
    employmentType: 'Full-Time',
    workingShift: 'General Shift (09:00 AM – 06:00 PM)',
    username: 'neha.gupta',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 98,
    leaveBalance: { annual: 12, sick: 8, personal: 3 },
    directReports: [],
    activity: [
      { date: '2026-06-02', event: 'Checked in at 8:42 AM', type: 'attendance' },
      { date: '2026-06-01', event: 'Leave request approved', type: 'leave' },
      { date: '2026-05-28', event: 'Profile updated by HR', type: 'system' },
    ],
  },
  {
    id: 'emp-002',
    employeeCode: 'EMP-1002',
    firstName: 'Rahul',
    lastName: 'Mehta',
    name: 'Rahul Mehta',
    email: 'rahul.mehta@nmrk.com',
    phone: '+91 98765 43211',
    dateOfBirth: '1988-07-22',
    department: 'Engineering',
    managerId: 'mgr-001',
    manager: 'Rajesh Kumar',
    joiningDate: '2020-01-15',
    status: 'Active',
    username: 'rahul.mehta',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 92,
    leaveBalance: { annual: 8, sick: 6, personal: 2 },
    directReports: [],
    activity: [
      { date: '2026-06-02', event: 'Checked in at 9:15 AM (Late)', type: 'attendance' },
      { date: '2026-05-30', event: 'Attendance correction submitted', type: 'attendance' },
    ],
  },
  {
    id: 'emp-003',
    employeeCode: 'EMP-1003',
    firstName: 'Sneha',
    lastName: 'Reddy',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@nmrk.com',
    phone: '+91 98765 43212',
    dateOfBirth: '1992-11-08',
    department: 'Sales',
    managerId: 'mgr-002',
    manager: 'Anita Desai',
    joiningDate: '2022-03-10',
    status: 'Active',
    username: 'sneha.reddy',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 96,
    leaveBalance: { annual: 15, sick: 9, personal: 4 },
    directReports: [],
    activity: [
      { date: '2026-06-02', event: 'Checked in at 8:30 AM', type: 'attendance' },
    ],
  },
  {
    id: 'emp-004',
    employeeCode: 'EMP-1004',
    firstName: 'Vikram',
    lastName: 'Singh',
    name: 'Vikram Singh',
    email: 'vikram.singh@nmrk.com',
    phone: '+91 98765 43213',
    dateOfBirth: '1985-04-30',
    department: 'Marketing',
    managerId: 'mgr-002',
    manager: 'Anita Desai',
    joiningDate: '2019-08-20',
    status: 'On Leave',
    username: 'vikram.singh',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 89,
    leaveBalance: { annual: 5, sick: 3, personal: 1 },
    directReports: [],
    activity: [
      { date: '2026-05-25', event: 'Leave started — Annual leave', type: 'leave' },
    ],
  },
  {
    id: 'emp-005',
    employeeCode: 'EMP-1005',
    firstName: 'Kavita',
    lastName: 'Nair',
    name: 'Kavita Nair',
    email: 'kavita.nair@nmrk.com',
    phone: '+91 98765 43214',
    dateOfBirth: '1993-01-12',
    department: 'HR',
    managerId: 'mgr-003',
    manager: 'Rohit Malhotra',
    joiningDate: '2023-02-01',
    status: 'Active',
    username: 'kavita.nair',
    role: 'HR Admin',
    accountStatus: 'Enabled',
    attendanceRate: 97,
    leaveBalance: { annual: 18, sick: 10, personal: 5 },
    directReports: ['emp-010'],
    activity: [
      { date: '2026-06-02', event: 'Processed 3 leave requests', type: 'system' },
    ],
  },
  {
    id: 'emp-006',
    employeeCode: 'EMP-1006',
    firstName: 'Deepak',
    lastName: 'Iyer',
    name: 'Deepak Iyer',
    email: 'deepak.iyer@nmrk.com',
    phone: '+91 98765 43215',
    dateOfBirth: '1987-09-05',
    department: 'Finance',
    managerId: 'mgr-003',
    manager: 'Rohit Malhotra',
    joiningDate: '2018-11-12',
    status: 'Active',
    username: 'deepak.iyer',
    role: 'Manager',
    accountStatus: 'Enabled',
    attendanceRate: 94,
    leaveBalance: { annual: 10, sick: 7, personal: 2 },
    directReports: ['emp-007', 'emp-008'],
    activity: [
      { date: '2026-06-01', event: 'Approved team attendance report', type: 'system' },
    ],
  },
  {
    id: 'emp-007',
    employeeCode: 'EMP-1007',
    firstName: 'Meera',
    lastName: 'Patel',
    name: 'Meera Patel',
    email: 'meera.patel@nmrk.com',
    phone: '+91 98765 43216',
    dateOfBirth: '1991-06-18',
    department: 'Finance',
    managerId: 'emp-006',
    manager: 'Deepak Iyer',
    joiningDate: '2021-09-15',
    status: 'Probation',
    username: 'meera.patel',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 91,
    leaveBalance: { annual: 20, sick: 10, personal: 5 },
    directReports: [],
    activity: [
      { date: '2026-06-02', event: 'Checked in at 8:55 AM', type: 'attendance' },
    ],
  },
  {
    id: 'emp-008',
    employeeCode: 'EMP-1008',
    firstName: 'Arjun',
    lastName: 'Menon',
    name: 'Arjun Menon',
    email: 'arjun.menon@nmrk.com',
    phone: '+91 98765 43217',
    dateOfBirth: '1989-12-03',
    department: 'Finance',
    managerId: 'emp-006',
    manager: 'Deepak Iyer',
    joiningDate: '2020-05-01',
    status: 'Inactive',
    username: 'arjun.menon',
    role: 'Employee',
    accountStatus: 'Disabled',
    attendanceRate: 0,
    leaveBalance: { annual: 0, sick: 0, personal: 0 },
    directReports: [],
    activity: [
      { date: '2026-04-01', event: 'Account deactivated', type: 'system' },
    ],
  },
  {
    id: 'emp-009',
    employeeCode: 'EMP-1009',
    firstName: 'Priya',
    lastName: 'Sharma',
    name: 'Priya Sharma',
    email: 'priya.sharma@nmrk.com',
    phone: '+91 98765 43218',
    dateOfBirth: '1994-08-27',
    department: 'Engineering',
    managerId: 'mgr-001',
    manager: 'Rajesh Kumar',
    joiningDate: '2024-01-08',
    status: 'Active',
    username: 'priya.sharma',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 99,
    leaveBalance: { annual: 20, sick: 10, personal: 5 },
    directReports: [],
    activity: [
      { date: '2026-06-02', event: 'Checked in at 8:00 AM', type: 'attendance' },
    ],
  },
  {
    id: 'emp-010',
    employeeCode: 'EMP-1010',
    firstName: 'Sanjay',
    lastName: 'Rao',
    name: 'Sanjay Rao',
    email: 'sanjay.rao@nmrk.com',
    phone: '+91 98765 43219',
    dateOfBirth: '1986-02-14',
    department: 'Operations',
    managerId: 'mgr-003',
    manager: 'Rohit Malhotra',
    joiningDate: '2017-04-22',
    status: 'Active',
    username: 'sanjay.rao',
    role: 'Manager',
    accountStatus: 'Enabled',
    attendanceRate: 95,
    leaveBalance: { annual: 7, sick: 5, personal: 2 },
    directReports: ['emp-011', 'emp-012'],
    activity: [
      { date: '2026-06-02', event: 'Shift assignment updated', type: 'system' },
    ],
  },
  {
    id: 'emp-011',
    employeeCode: 'EMP-1011',
    firstName: 'Nina',
    lastName: 'Patel',
    name: 'Nina Patel',
    email: 'nina.patel@nmrk.com',
    phone: '+91 98765 43220',
    dateOfBirth: '1995-05-09',
    department: 'Operations',
    managerId: 'emp-010',
    manager: 'Sanjay Rao',
    joiningDate: '2023-07-01',
    status: 'Active',
    username: 'nina.patel',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 93,
    leaveBalance: { annual: 16, sick: 9, personal: 4 },
    directReports: [],
    activity: [],
  },
  {
    id: 'emp-012',
    employeeCode: 'EMP-1012',
    firstName: 'Karan',
    lastName: 'Joshi',
    name: 'Karan Joshi',
    email: 'karan.joshi@nmrk.com',
    phone: '+91 98765 43221',
    dateOfBirth: '1990-10-21',
    department: 'Operations',
    managerId: 'emp-010',
    manager: 'Sanjay Rao',
    joiningDate: '2022-11-14',
    status: 'Active',
    username: 'karan.joshi',
    role: 'Employee',
    accountStatus: 'Enabled',
    attendanceRate: 90,
    leaveBalance: { annual: 14, sick: 8, personal: 3 },
    directReports: [],
    activity: [
      { date: '2026-05-29', event: 'Late arrival — 3rd this month', type: 'attendance' },
    ],
  },
];

export function getEmployeeById(id) {
  return MOCK_EMPLOYEES.find((e) => e.id === id) || null;
}

export function getManagerById(id) {
  return managers[id] || MOCK_EMPLOYEES.find((e) => e.id === id) || null;
}

export function getManagerOptions() {
  const mgrNames = [...new Set(MOCK_EMPLOYEES.map((e) => e.manager).filter(Boolean))];
  return mgrNames.sort();
}

export function isEmployeeCodeUnique(code, excludeId = null) {
  return !MOCK_EMPLOYEES.some(
    (e) => e.employeeCode.toLowerCase() === code.trim().toLowerCase() && e.id !== excludeId,
  );
}

export function isEmailUnique(email, excludeId = null) {
  return !MOCK_EMPLOYEES.some(
    (e) => e.email.toLowerCase() === email.trim().toLowerCase() && e.id !== excludeId,
  );
}

export function getStatusVariant(status) {
  const map = {
    Active: 'success',
    Inactive: 'neutral',
    'On Leave': 'warning',
    Probation: 'accent',
    Enabled: 'success',
    Disabled: 'danger',
  };
  return map[status] || 'neutral';
}

export function getDepartmentColor(dept) {
  const map = {
    Engineering: 'primary',
    Sales: 'success',
    Marketing: 'accent',
    Operations: 'warning',
    HR: 'danger',
    Finance: 'primary',
    IT: 'primary',
    Graphics: 'accent',
  };
  return map[dept] || 'neutral';
}

MOCK_EMPLOYEES.forEach((employee) => {
  if (!employee.employmentType) {
    employee.employmentType = 'Full-Time';
  }
  const deptDefault = getDefaultWorkingShift(employee.department);
  if (!employee.workingShift) {
    employee.workingShift = deptDefault;
  } else if (
    employee.department &&
    DEPARTMENT_DEFAULT_SHIFTS[employee.department] &&
    (
      employee.workingShift === 'General Shift (10:00 AM – 07:00 PM)' ||
      employee.workingShift === 'Morning Shift (09:00 AM – 06:00 PM)'
    )
  ) {
    employee.workingShift = deptDefault;
  }
});
