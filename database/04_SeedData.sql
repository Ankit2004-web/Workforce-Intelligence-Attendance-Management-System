/*
================================================================================
  WFIMS - Script: 04_SeedData.sql
  Sample seed data aligned with frontend mock datasets
  Default admin password: Admin@123 (replace hash in production)
================================================================================
*/
USE WFIMS;
GO

SET NOCOUNT ON;

-- BCrypt hashes for portal test accounts (change after first login in production)
DECLARE @AdminHash    NVARCHAR(512) = N'$2a$11$apVr0U9RQ10XkTpfiscpauKEiGMp26F2hpw.n6qfQg1BFJlDfbpl.';
DECLARE @HrHash       NVARCHAR(512) = N'$2a$11$G5ljZf8Pb6JOvRe4ILgwS.tmXVizzzFp2uZr3mbUZOUsIrireEPlm';
DECLARE @ManagerHash  NVARCHAR(512) = N'$2a$11$8wyLYX1dpEbQjL.e9rzQt.cIcjx6N.ndgMrppFIeQEuQ/yH1bBLlK';
DECLARE @EmployeeHash NVARCHAR(512) = N'$2a$11$vRjV6H9r7B1lIf7NpH.cLuYf5ME3NzkoQrZShPEaVHhSLeT4Fz/qm';
DECLARE @PasswordHash NVARCHAR(512) = @AdminHash;

/* ============================================================================
   ORGANIZATION
   ============================================================================ */
INSERT INTO dbo.Departments (DepartmentCode, DepartmentName, Description) VALUES
(N'TECH', N'Technology',       N'Information technology and product engineering'),
(N'SAL',  N'Sales',             N'Revenue and customer acquisition'),
(N'MKT',  N'Marketing',         N'Brand, campaigns, and growth'),
(N'OPS',  N'Operations',        N'Business operations and logistics'),
(N'HR',   N'Human Resources',   N'People operations and policy'),
(N'FIN',  N'Finance',           N'Financial planning and accounting'),
(N'GFX',  N'Graphics',          N'Design, visual media, and creative production');

INSERT INTO dbo.Locations (LocationCode, LocationName, TimeZoneId) VALUES
(N'BLR',  N'Bengaluru',          N'Asia/Kolkata'),
(N'HYD',  N'Hyderabad',          N'Asia/Kolkata'),
(N'MUM',  N'Mumbai',             N'Asia/Kolkata'),
(N'CHN',  N'Chennai',            N'Asia/Kolkata'),
(N'REM',  N'Remote',             N'Asia/Kolkata');

INSERT INTO dbo.Teams (TeamCode, TeamName, DepartmentId) VALUES
(N'ALPHA', N'Team Alpha', (SELECT DepartmentId FROM dbo.Departments WHERE DepartmentCode = N'TECH')),
(N'BETA',  N'Team Beta',  (SELECT DepartmentId FROM dbo.Departments WHERE DepartmentCode = N'SAL')),
(N'GAMMA', N'Team Gamma', (SELECT DepartmentId FROM dbo.Departments WHERE DepartmentCode = N'OPS'));

/* ============================================================================
   RBAC FOUNDATION
   ============================================================================ */
INSERT INTO dbo.Modules (ModuleCode, ModuleName, DisplayOrder) VALUES
(N'dashboard',     N'Dashboard',              1),
(N'employees',     N'Employee Management',    2),
(N'attendance',    N'Attendance',             3),
(N'leave',         N'Leave',                  4),
(N'notifications', N'Notifications',          5),
(N'reports',       N'Reports',                6),
(N'users',         N'User Management',        7),
(N'settings',      N'Settings',               8);

INSERT INTO dbo.PermissionActions (ActionCode, ActionName) VALUES
(N'create',  N'Create'),
(N'read',    N'Read'),
(N'update',  N'Update'),
(N'delete',  N'Delete'),
(N'approve', N'Approve'),
(N'export',  N'Export');

-- Generate all module × action permissions
INSERT INTO dbo.Permissions (ModuleId, PermissionActionId)
SELECT m.ModuleId, pa.PermissionActionId
FROM dbo.Modules m
CROSS JOIN dbo.PermissionActions pa;

INSERT INTO dbo.Roles (RoleCode, RoleName, Description, IsSystemRole) VALUES
(N'employee',     N'Employee',     N'Standard workforce user with self-service access', 1),
(N'manager',      N'Manager',      N'Team lead with approval rights', 1),
(N'hr',           N'HR',           N'Human resources administrator', 1),
(N'admin',        N'Admin',        N'System administrator', 1);

/* Grant permissions — Admin gets all */
INSERT INTO dbo.RolePermissions (RoleId, PermissionId, IsGranted)
SELECT r.RoleId, p.PermissionId, 1
FROM dbo.Roles r
CROSS JOIN dbo.Permissions p
WHERE r.RoleCode = N'admin';

/* Employee: read dashboard, attendance CRU, leave CRU, notifications read, settings update */
INSERT INTO dbo.RolePermissions (RoleId, PermissionId, IsGranted)
SELECT r.RoleId, p.PermissionId, 1
FROM dbo.Roles r
JOIN dbo.Permissions p ON 1=1
JOIN dbo.Modules m ON p.ModuleId = m.ModuleId
JOIN dbo.PermissionActions pa ON p.PermissionActionId = pa.PermissionActionId
WHERE r.RoleCode = N'employee'
  AND (
    (m.ModuleCode = N'dashboard' AND pa.ActionCode = N'read')
    OR (m.ModuleCode = N'attendance' AND pa.ActionCode IN (N'read', N'create', N'update'))
    OR (m.ModuleCode = N'leave' AND pa.ActionCode IN (N'read', N'create', N'update'))
    OR (m.ModuleCode = N'notifications' AND pa.ActionCode = N'read')
    OR (m.ModuleCode = N'settings' AND pa.ActionCode IN (N'read', N'update'))
  );

/* Manager: attendance/leave approve, reports export */
INSERT INTO dbo.RolePermissions (RoleId, PermissionId, IsGranted)
SELECT r.RoleId, p.PermissionId, 1
FROM dbo.Roles r
JOIN dbo.Permissions p ON 1=1
JOIN dbo.Modules m ON p.ModuleId = m.ModuleId
JOIN dbo.PermissionActions pa ON p.PermissionActionId = pa.PermissionActionId
WHERE r.RoleCode = N'manager'
  AND (
    (m.ModuleCode IN (N'dashboard', N'employees', N'notifications', N'settings') AND pa.ActionCode IN (N'read', N'export', N'update'))
    OR (m.ModuleCode = N'attendance' AND pa.ActionCode IN (N'read', N'create', N'update', N'approve', N'export'))
    OR (m.ModuleCode = N'leave' AND pa.ActionCode IN (N'read', N'create', N'update', N'approve'))
    OR (m.ModuleCode = N'reports' AND pa.ActionCode IN (N'read', N'export'))
  );

/* HR: employee management, leave policy, leave approve */
INSERT INTO dbo.RolePermissions (RoleId, PermissionId, IsGranted)
SELECT r.RoleId, p.PermissionId, 1
FROM dbo.Roles r
JOIN dbo.Permissions p ON 1=1
JOIN dbo.Modules m ON p.ModuleId = m.ModuleId
JOIN dbo.PermissionActions pa ON p.PermissionActionId = pa.PermissionActionId
WHERE r.RoleCode = N'hr'
  AND (
    (m.ModuleCode IN (N'dashboard', N'notifications', N'settings', N'reports') AND pa.ActionCode IN (N'read', N'export', N'update'))
    OR (m.ModuleCode = N'employees' AND pa.ActionCode IN (N'read', N'create', N'update', N'export'))
    OR (m.ModuleCode = N'attendance' AND pa.ActionCode IN (N'read', N'export'))
    OR (m.ModuleCode = N'leave' AND pa.ActionCode IN (N'read', N'create', N'update', N'approve', N'export'))
  );

/* ============================================================================
   USERS
   ============================================================================ */
INSERT INTO dbo.Users (Username, Email, PasswordHash, FirstName, LastName, Phone, Status, IsTwoFactorEnabled, LastLoginAt) VALUES
(N'abiswas',    N'Ankit.Biswas@nmrk.com',    @AdminHash,    N'Ankit',   N'Biswas',    N'+91 98765 43210', N'Active',   1, '2026-06-02T09:15:00'),
(N'ngupta',     N'neha.gupta@nmrk.com',      @ManagerHash,  N'Neha',    N'Gupta',     N'+91 98765 43211', N'Active',   0, '2026-06-02T08:42:00'),
(N'rmehta',     N'rahul.mehta@nmrk.com',     @EmployeeHash, N'Rahul',   N'Mehta',     N'+91 98765 43212', N'Active',   0, '2026-06-01T17:55:00'),
(N'sreddy',     N'sneha.reddy@nmrk.com',     @PasswordHash, N'Sneha',   N'Reddy',     N'+91 98765 43213', N'Active',   0, '2026-06-02T07:30:00'),
(N'vsingh',     N'vikram.singh@nmrk.com',    @PasswordHash, N'Vikram',  N'Singh',     N'+91 98765 43214', N'Inactive', 0, '2026-05-15T16:00:00'),
(N'knair',      N'kavita.nair@nmrk.com',     @PasswordHash, N'Kavita',  N'Nair',      N'+91 98765 43215', N'Locked',   0, '2026-05-28T08:00:00'),
(N'diyer',      N'deepak.iyer@nmrk.com',     @PasswordHash, N'Deepak',  N'Iyer',      N'+91 98765 43216', N'Active',   1, '2026-06-02T06:00:00'),
(N'mpatel',     N'meera.patel@nmrk.com',     @PasswordHash, N'Meera',   N'Patel',     N'+91 98765 43217', N'Active',   0, '2026-06-01T09:10:00'),
(N'psharma',    N'priya.sharma@nmrk.com',    @HrHash,       N'Priya',   N'Sharma',    N'+91 98765 43218', N'Active',   0, '2026-05-31T14:22:00'),
(N'srao',       N'sanjay.rao@nmrk.com',      @PasswordHash, N'Sanjay',  N'Rao',       N'+91 98765 43219', N'Active',   0, '2026-06-01T11:45:00'),
(N'admin',      N'admin@nmrk.com',           @AdminHash,    N'System',  N'Admin',     N'+91 98765 43200', N'Active',   1, '2026-06-02T08:00:00'),
(N'hr',         N'hr@nmrk.com',              @HrHash,       N'HR',      N'User',      N'+91 90000 00001', N'Active',   0, '2026-06-02T08:30:00'),
(N'manager',    N'manager@nmrk.com',         @ManagerHash,  N'Manager', N'User',      N'+91 90000 00002', N'Active',   0, '2026-06-02T08:45:00'),
(N'employee',   N'employee@nmrk.com',        @EmployeeHash, N'Employee',N'User',      N'+91 90000 00003', N'Active',   0, '2026-06-02T09:00:00'),
(N'ankush',     N'Ankush.Biswas@nmrk.com',   @ManagerHash,  N'Ankush',  N'Biswas',    N'+91 98765 44001', N'Active',   0, '2026-06-02T09:05:00'),
(N'niraj',      N'niraj.kumar@nmrk.com',     @EmployeeHash, N'Niraj',   N'Kumar',     N'+91 98765 44002', N'Active',   0, '2026-06-02T09:10:00');

INSERT INTO dbo.UserRoles (UserId, RoleId, AssignedByUserId)
SELECT u.UserId, r.RoleId, (SELECT UserId FROM dbo.Users WHERE Username = N'admin')
FROM dbo.Users u
JOIN dbo.Roles r ON r.RoleCode = CASE u.Username
    WHEN N'abiswas' THEN N'admin'
    WHEN N'ngupta' THEN N'manager'
    WHEN N'rmehta' THEN N'employee'
    WHEN N'sreddy' THEN N'hr'
    WHEN N'vsingh' THEN N'manager'
    WHEN N'knair' THEN N'employee'
    WHEN N'diyer' THEN N'admin'
    WHEN N'mpatel' THEN N'employee'
    WHEN N'psharma' THEN N'hr'
    WHEN N'srao' THEN N'admin'
    WHEN N'admin' THEN N'admin'
    WHEN N'hr' THEN N'hr'
    WHEN N'manager' THEN N'manager'
    WHEN N'employee' THEN N'employee'
    WHEN N'ankush' THEN N'manager'
    WHEN N'niraj' THEN N'employee'
END;

INSERT INTO dbo.UserLoginActivities (UserId, LoginAt, IpAddress, DeviceInfo, LocationInfo, Status) VALUES
((SELECT UserId FROM dbo.Users WHERE Username = N'abiswas'),   '2026-06-02T09:15:00', N'192.168.1.10',  N'Windows · Chrome',  N'Bengaluru, India', N'Success'),
((SELECT UserId FROM dbo.Users WHERE Username = N'diyer'),     '2026-06-02T06:00:00', N'192.168.1.1',   N'Windows · Chrome',  N'Bengaluru, India', N'Success'),
((SELECT UserId FROM dbo.Users WHERE Username = N'knair'),     '2026-05-28T08:05:00', N'203.0.113.42',  N'Unknown',           N'Unknown',          N'Failed');

/* ============================================================================
   SHIFT TEMPLATES (required before employee working shift assignment)
   ============================================================================ */
INSERT INTO dbo.ShiftTemplates (TemplateCode, TemplateName, StartTime, EndTime, BreakMinutes, IsOvernight, ColorHex) VALUES
(N'MORNING', N'Morning Shift',  '09:00', '18:00', 60, 0, N'#1F6FEB'),
(N'EVENING', N'Evening Shift',  '14:00', '23:00', 60, 0, N'#F59E0B'),
(N'NIGHT',   N'Night Shift',    '22:00', '07:00', 60, 1, N'#7C3AED'),
(N'GENERAL', N'General Shift',  '10:00', '19:00', 60, 0, N'#0E9F6E'),
(N'GENERAL_TECH', N'General Shift (Technology)', '12:00', '21:00', 60, 0, N'#1F6FEB'),
(N'GENERAL_GFX', N'General Shift (Graphics)', '15:00', '22:00', 60, 0, N'#EC4899');

/* ============================================================================
   EMPLOYEES
   ============================================================================ */
INSERT INTO dbo.Employees (UserId, EmployeeCode, FirstName, LastName, Email, Phone, DateOfBirth, Gender, DepartmentId, LocationId, ManagerId, JoiningDate, EmploymentStatus, EmploymentType, WorkingShiftTemplateId, JobTitle)
SELECT u.UserId, v.EmployeeCode, v.FirstName, v.LastName, v.Email, v.Phone, v.DOB, v.Gender, d.DepartmentId, l.LocationId, NULL, v.JoiningDate, v.Status, v.EmploymentType, st.ShiftTemplateId, v.JobTitle
FROM (VALUES
    (N'abiswas',  N'EMP001',   N'Ankit',  N'Biswas',  N'Ankit.Biswas@nmrk.com',  N'+91 98765 43210', '1985-01-10', N'Male',   N'TECH', N'BLR', '2020-01-01', N'Active',   N'Full-Time', N'GENERAL_TECH', N'IT Administrator'),
    (N'ngupta',   N'EMP-1001', N'Neha',   N'Gupta',   N'neha.gupta@nmrk.com',    N'+91 98765 43211', '1990-03-15', N'Female', N'TECH', N'BLR', '2021-06-01', N'Active',   N'Full-Time', N'GENERAL_TECH', N'Senior Engineer'),
    (N'rmehta',   N'EMP-1002', N'Rahul',  N'Mehta',   N'rahul.mehta@nmrk.com',   N'+91 98765 43212', '1988-07-22', N'Male',   N'TECH', N'BLR', '2020-01-15', N'Active',   N'Full-Time', N'GENERAL_TECH', N'Software Engineer'),
    (N'sreddy',   N'EMP-1003', N'Sneha',  N'Reddy',   N'sneha.reddy@nmrk.com',   N'+91 98765 43213', '1992-11-08', N'Female', N'SAL', N'HYD', '2022-03-10', N'Active',   N'Full-Time', N'GENERAL', N'Sales Executive'),
    (N'vsingh',   N'EMP-1004', N'Vikram', N'Singh',   N'vikram.singh@nmrk.com',  N'+91 98765 43214', '1985-04-30', N'Male',   N'MKT', N'MUM', '2019-08-20', N'On Leave', N'Full-Time', N'GENERAL', N'Marketing Manager'),
    (N'knair',    N'EMP-1005', N'Kavita', N'Nair',    N'kavita.nair@nmrk.com',    N'+91 98765 43215', '1993-02-14', N'Female', N'HR',  N'BLR', '2025-01-08', N'Active',   N'Intern',    N'GENERAL', N'HR Coordinator'),
    (N'diyer',    N'EMP-1006', N'Deepak', N'Iyer',    N'deepak.iyer@nmrk.com',   N'+91 98765 43216', '1980-06-01', N'Male',   N'TECH', N'BLR', '2023-01-01', N'Active',   N'Full-Time', N'GENERAL_TECH', N'System Administrator'),
    (N'mpatel',   N'EMP-1007', N'Meera',  N'Patel',   N'meera.patel@nmrk.com',   N'+91 98765 43217', '1991-09-20', N'Female', N'FIN', N'BLR', '2024-08-22', N'Active',   N'Contractor', N'NIGHT',   N'Financial Analyst'),
    (N'psharma',  N'EMP-1008', N'Priya',  N'Sharma',  N'priya.sharma@nmrk.com',  N'+91 98765 43218', '1994-12-05', N'Female', N'HR',  N'REM', '2024-04-05', N'Active',   N'Full-Time', N'GENERAL', N'HR Specialist'),
    (N'srao',     N'EMP-1009', N'Sanjay', N'Rao',     N'sanjay.rao@nmrk.com',    N'+91 98765 43219', '1987-08-18', N'Male',   N'OPS', N'CHN', '2024-07-18', N'Active',   N'Contractor',  N'GENERAL', N'Operations Lead'),
    (N'employee', N'EMP-1010', N'Portal', N'Employee',N'employee@nmrk.com',      N'+91 90000 00003', '1995-05-20', N'Male',   N'TECH', N'BLR', '2025-06-01', N'Active',   N'Full-Time', N'GENERAL_TECH', N'Software Engineer'),
    (N'admin',    N'EMP-ADMIN', N'System', N'Admin',  N'admin@nmrk.com',       N'+91 98765 43200', '1982-02-01', N'Male',   N'TECH', N'BLR', '2019-01-01', N'Active',   N'Full-Time', N'GENERAL_TECH', N'System Administrator'),
    (N'hr',       N'EMP-HR',    N'HR',     N'User',   N'hr@nmrk.com',          N'+91 90000 00001', '1988-04-12', N'Female', N'HR',   N'BLR', '2020-03-01', N'Active',   N'Full-Time', N'GENERAL',      N'HR Business Partner'),
    (N'manager',  N'EMP-MGR',   N'Manager',N'User',   N'manager@nmrk.com',     N'+91 90000 00002', '1986-08-25', N'Male',   N'TECH', N'BLR', '2021-01-01', N'Active',   N'Full-Time', N'GENERAL_TECH', N'Engineering Manager'),
    (N'ankush',   N'NWM-MGR-001', N'Ankush', N'Biswas', N'Ankush.Biswas@nmrk.com', N'+91 98765 44001', '1987-05-18', N'Male', N'TECH', N'BLR', '2018-06-01', N'Active', N'Full-Time', N'GENERAL_TECH', N'Engineering Manager'),
    (N'niraj',    N'NWM-EMP-001', N'Niraj', N'Kumar',  N'niraj.kumar@nmrk.com',   N'+91 98765 44002', '1996-11-03', N'Male', N'TECH', N'BLR', '2024-01-15', N'Active', N'Full-Time', N'GENERAL_TECH', N'Software Engineer')
) AS v(Username, EmployeeCode, FirstName, LastName, Email, Phone, DOB, Gender, DeptCode, LocCode, JoiningDate, Status, EmploymentType, ShiftCode, JobTitle)
JOIN dbo.Users u ON u.Username = v.Username
JOIN dbo.Departments d ON d.DepartmentCode = v.DeptCode
JOIN dbo.Locations l ON l.LocationCode = v.LocCode
JOIN dbo.ShiftTemplates st ON st.TemplateCode = v.ShiftCode;

-- Set managers
UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'EMP001'
WHERE e.EmployeeCode IN (N'EMP-1001', N'EMP-1002', N'EMP-1006', N'EMP-1010', N'EMP-MGR', N'EMP-HR', N'NWM-EMP-001');

UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'NWM-MGR-001'
WHERE e.EmployeeCode = N'NWM-EMP-001';

UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'EMP001'
WHERE e.EmployeeCode IN (N'EMP-ADMIN', N'EMP-MGR');

UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'EMP-1003'
WHERE e.EmployeeCode = N'EMP-1004';

INSERT INTO dbo.EmployeeTeams (EmployeeId, TeamId, IsPrimary)
SELECT e.EmployeeId, t.TeamId, 1
FROM dbo.Employees e
JOIN dbo.Teams t ON t.TeamCode = CASE e.EmployeeCode
    WHEN N'EMP-1001' THEN N'ALPHA' WHEN N'EMP-1002' THEN N'ALPHA'
    WHEN N'EMP-1003' THEN N'BETA'  WHEN N'EMP-1004' THEN N'BETA'
    WHEN N'EMP-1009' THEN N'GAMMA' WHEN N'EMP-1008' THEN N'GAMMA'
    ELSE NULL END
WHERE t.TeamCode IS NOT NULL;

/* ============================================================================
   SHIFT HOLIDAYS & LEGACY ASSIGNMENTS
   ============================================================================ */
INSERT INTO dbo.ShiftHolidays (HolidayDate, HolidayName) VALUES
('2026-06-02', N'Company Foundation Day'),
('2026-06-15', N'Regional Holiday');

INSERT INTO dbo.ShiftAssignments (EmployeeId, ShiftTemplateId, EffectiveFrom, EffectiveTo, AssignedByUserId)
SELECT e.EmployeeId, st.ShiftTemplateId, '2026-06-01', '2026-12-31',
       (SELECT UserId FROM dbo.Users WHERE Username = N'admin')
FROM dbo.Employees e
JOIN dbo.ShiftTemplates st ON st.TemplateCode = CASE e.EmployeeCode
    WHEN N'EMP-1001' THEN N'MORNING' WHEN N'EMP-1002' THEN N'MORNING'
    WHEN N'EMP-1003' THEN N'GENERAL' WHEN N'EMP-1007' THEN N'NIGHT'
    ELSE N'GENERAL' END
WHERE e.EmployeeCode IN (N'EMP-1001', N'EMP-1002', N'EMP-1003', N'EMP-1007', N'EMP-1009');

/* ============================================================================
   LEAVE
   ============================================================================ */
INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval) VALUES
(N'CASUAL',     N'Casual Leave',       1,  9, 1),
(N'EARNED',     N'Earned Leave',       1, 15, 1),
(N'SICK',       N'Sick Leave',         1,  9, 1),
(N'FLOATER',    N'Floater Holiday',    1,  2, 1),
(N'BEREAVEMENT',N'Bereavement Leave',  1,  5, 1),
(N'PATERNITY',  N'Paternity Leave',    1,  5, 1),
(N'MATERNITY',  N'Maternity Leave',    1,  5, 1);

INSERT INTO dbo.LeaveBalances (EmployeeId, LeaveTypeId, BalanceYear, EntitledDays, UsedDays, PendingDays, CarriedForwardDays)
SELECT e.EmployeeId, lt.LeaveTypeId, 2026,
    CASE lt.LeaveTypeCode
        WHEN N'CASUAL' THEN 9 WHEN N'EARNED' THEN 15 WHEN N'SICK' THEN 9
        WHEN N'FLOATER' THEN 2 WHEN N'BEREAVEMENT' THEN 5 WHEN N'PATERNITY' THEN 5 WHEN N'MATERNITY' THEN 5
        ELSE 0 END,
    CASE WHEN lt.LeaveTypeCode = N'EARNED' AND e.EmployeeCode = N'EMP-1001' THEN 3 ELSE 0 END,
    CASE WHEN lt.LeaveTypeCode = N'CASUAL' AND e.EmployeeCode = N'EMP-1003' THEN 1 ELSE 0 END,
    0
FROM dbo.Employees e
CROSS JOIN dbo.LeaveTypes lt
WHERE lt.LeaveTypeCode IN (N'CASUAL', N'EARNED', N'SICK', N'FLOATER', N'BEREAVEMENT', N'PATERNITY', N'MATERNITY')
  AND NOT (e.Gender = N'Female' AND lt.LeaveTypeCode = N'PATERNITY')
  AND NOT (ISNULL(e.Gender, N'Male') <> N'Female' AND lt.LeaveTypeCode = N'MATERNITY');

INSERT INTO dbo.LeaveRequests (EmployeeId, LeaveTypeId, StartDate, EndDate, TotalDays, Reason, Status, SubmittedAt, ApprovedByUserId, ApprovedAt)
SELECT e.EmployeeId, lt.LeaveTypeId, v.StartDate, v.EndDate, v.TotalDays, v.Reason, v.Status, v.SubmittedAt,
       CASE WHEN v.Status = N'Approved' THEN (SELECT UserId FROM dbo.Users WHERE Username = N'ngupta') END,
       CASE WHEN v.Status = N'Approved' THEN v.SubmittedAt END
FROM (VALUES
    (N'EMP-1001', N'EARNED',   '2026-06-10', '2026-06-12', 3.0, N'Family vacation',           N'Approved', '2026-06-01T10:00:00'),
    (N'EMP-1002', N'SICK',     '2026-05-28', '2026-05-29', 2.0, N'Medical appointment',       N'Approved', '2026-05-27T09:00:00'),
    (N'EMP-1003', N'CASUAL',   '2026-06-15', '2026-06-15', 1.0, N'Personal errand',           N'Pending',  '2026-06-02T11:00:00'),
    (N'EMP-1004', N'EARNED',   '2026-05-25', '2026-05-30', 5.0, N'Project deadline conflict', N'Rejected', '2026-05-20T14:00:00')
) AS v(EmpCode, LeaveCode, StartDate, EndDate, TotalDays, Reason, Status, SubmittedAt)
JOIN dbo.Employees e ON e.EmployeeCode = v.EmpCode
JOIN dbo.LeaveTypes lt ON lt.LeaveTypeCode = v.LeaveCode;

/* ============================================================================
   ATTENDANCE
   ============================================================================ */
INSERT INTO dbo.AttendanceRecords (EmployeeId, AttendanceDate, ShiftTemplateId, CheckInTime, CheckOutTime, WorkMinutes, BreakMinutes, Status, Source, LateMinutes)
SELECT e.EmployeeId, v.AttDate,
       (SELECT ShiftTemplateId FROM dbo.ShiftTemplates WHERE TemplateCode = N'GENERAL'),
       v.CheckIn, v.CheckOut, v.WorkMin, v.BreakMin, v.Status, v.Source, v.LateMin
FROM (VALUES
    (N'EMP-1001', '2026-06-02', '2026-06-02T08:42:00', NULL,                  0,   45, N'Present',  N'Web',      0),
    (N'EMP-1001', '2026-06-01', '2026-06-01T08:55:00', '2026-06-01T18:05:00', 490, 60, N'Late',     N'Mobile',   15),
    (N'EMP-1002', '2026-06-02', '2026-06-02T09:15:00', NULL,                  0,   0,  N'Late',     N'Web',      15),
    (N'EMP-1002', '2026-06-01', '2026-06-01T09:15:00', '2026-06-01T18:00:00', 465, 60, N'Late',     N'Web',      15),
    (N'EMP-1003', '2026-06-02', '2026-06-02T08:30:00', NULL,                  0,   0,  N'Present',  N'Biometric',   0),
    (N'EMP-1001', '2026-05-28', NULL,                  NULL,                  0,   0,  N'Absent',   NULL,           0)
) AS v(EmpCode, AttDate, CheckIn, CheckOut, WorkMin, BreakMin, Status, Source, LateMin)
JOIN dbo.Employees e ON e.EmployeeCode = v.EmpCode;

INSERT INTO dbo.AttendanceEvents (AttendanceRecordId, EventType, EventTime, Source)
SELECT ar.AttendanceRecordId, N'CheckIn', ar.CheckInTime, ar.Source
FROM dbo.AttendanceRecords ar
WHERE ar.CheckInTime IS NOT NULL;

INSERT INTO dbo.AttendanceEvents (AttendanceRecordId, EventType, EventTime, Source)
SELECT ar.AttendanceRecordId, N'CheckOut', ar.CheckOutTime, ar.Source
FROM dbo.AttendanceRecords ar
WHERE ar.CheckOutTime IS NOT NULL;

INSERT INTO dbo.AttendanceCorrections (AttendanceRecordId, RequestedByUserId, RequestedChange, Reason, Status, SubmittedAt)
SELECT ar.AttendanceRecordId,
       (SELECT UserId FROM dbo.Users WHERE Username = N'rmehta'),
       N'Check-out time: 6:00 PM → 6:45 PM',
       N'Client meeting ran over scheduled time.',
       N'Pending',
       '2026-06-02T10:30:00'
FROM dbo.AttendanceRecords ar
JOIN dbo.Employees e ON ar.EmployeeId = e.EmployeeId
WHERE e.EmployeeCode = N'EMP-1002' AND ar.AttendanceDate = '2026-06-01';

/* ============================================================================
   NOTIFICATIONS
   ============================================================================ */
INSERT INTO dbo.NotificationTypes (TypeCode, TypeName, Category, ModuleReference) VALUES
(N'CHECK_IN_REMINDER',  N'Check-In Reminder',  N'Attendance', N'/attendance'),
(N'MISSED_CHECKOUT',    N'Missed Check-Out',   N'Attendance', N'/attendance'),
(N'LATE_ARRIVAL',       N'Late Arrival',       N'Attendance', N'/attendance/history'),
(N'LEAVE_APPROVED',     N'Leave Approved',     N'Leave',      N'/leave/history'),
(N'LEAVE_REJECTED',     N'Leave Rejected',     N'Leave',      N'/leave/history'),
(N'LEAVE_PENDING',      N'Leave Pending',      N'Leave',      N'/leave/history'),
(N'SHIFT_ASSIGNED',     N'Shift Assigned',     N'Shift',      N'/shift/calendar'),
(N'SHIFT_UPDATED',      N'Shift Updated',      N'Shift',      N'/shift/assignment'),
(N'PASSWORD_CHANGED',   N'Password Changed',   N'System',     N'/settings/profile'),
(N'SECURITY_ALERT',     N'Security Alert',     N'System',     N'/settings/system'),
(N'NEW_ROLE_ASSIGNED',  N'New Role Assigned',  N'System',     N'/roles');

INSERT INTO dbo.Notifications (RecipientUserId, NotificationTypeId, Title, Message, Channel, Status, ModuleRoute, CreatedAt)
SELECT u.UserId, nt.NotificationTypeId, v.Title, v.Message, v.Channel, v.Status, v.Route, v.CreatedAt
FROM (VALUES
    (N'abiswas',  N'CHECK_IN_REMINDER', N'Check-In Reminder',  N'You have not checked in today. Please check in before 9:30 AM.', N'InApp', N'Unread', N'/attendance',           '2026-06-02T08:15:00'),
    (N'abiswas',  N'LEAVE_APPROVED',    N'Leave Approved',     N'Your leave request for Jun 10–12 has been approved.',              N'Email', N'Unread', N'/leave/history',        '2026-06-02T07:42:00'),
    (N'rmehta',   N'SHIFT_ASSIGNED',    N'Shift Assigned',     N'You have been assigned to Morning Shift effective Jun 5.',         N'Teams', N'Unread', N'/shift/calendar',       '2026-06-01T16:30:00'),
    (N'abiswas',  N'SECURITY_ALERT',    N'Security Alert',     N'New sign-in detected from Windows · Chrome · Bengaluru, India.',   N'Email', N'Read',   N'/settings/system',      '2026-06-01T14:20:00'),
    (N'ngupta',   N'LEAVE_PENDING',     N'Leave Approval Required', N'Rahul Mehta submitted a leave request awaiting your review.',      N'InApp', N'Unread', N'/leave/approval',        '2026-06-02T09:05:00'),
    (N'ngupta',   N'LATE_ARRIVAL',      N'Team Late Arrival',      N'Rahul Mehta checked in late on Jun 2.',                            N'InApp', N'Unread', N'/attendance/history',     '2026-06-02T09:20:00'),
    (N'manager',  N'LEAVE_PENDING',     N'Leave Approval Required', N'A team leave request is waiting for manager approval.',            N'InApp', N'Unread', N'/leave/approval',        '2026-06-02T08:50:00'),
    (N'mpatel',   N'LATE_ARRIVAL',      N'Late Arrival',       N'Your check-in at 9:47 AM was recorded as late.',                   N'InApp', N'Read',   N'/attendance/history',   '2026-05-31T09:50:00')
) AS v(Username, TypeCode, Title, Message, Channel, Status, Route, CreatedAt)
JOIN dbo.Users u ON u.Username = v.Username
JOIN dbo.NotificationTypes nt ON nt.TypeCode = v.TypeCode;

INSERT INTO dbo.UserNotificationPreferences (UserId, PreferenceKey, InAppEnabled, EmailEnabled, TeamsEnabled, Frequency)
SELECT UserId, N'checkInReminder', 1, 1, 0, N'Immediate' FROM dbo.Users WHERE Username = N'abiswas';

/* ============================================================================
   REPORTS
   ============================================================================ */
INSERT INTO dbo.ReportDefinitions (ReportCode, ReportName, ReportCategory, Description, DefaultFormat) VALUES
(N'ATTENDANCE_REPORT',   N'Attendance Report',           N'Attendance',  N'Daily and weekly attendance compliance', N'Excel'),
(N'LEAVE_ANALYTICS',     N'Leave Analytics',             N'Leave',       N'Leave utilization and trends',           N'Excel'),
(N'WORKFORCE_ANALYTICS', N'Workforce Intelligence Analytics', N'Workforce', N'Executive workforce KPIs',          N'PDF');

INSERT INTO dbo.ReportExecutions (ReportDefinitionId, ExecutedByUserId, ExportFormat, FileName, DateFrom, DateTo, Status)
SELECT rd.ReportDefinitionId, u.UserId, N'Excel', N'attendance-report-2026-06-02.xlsx', '2026-06-01', '2026-06-30', N'Completed'
FROM dbo.ReportDefinitions rd
JOIN dbo.Users u ON u.Username = N'abiswas'
WHERE rd.ReportCode = N'ATTENDANCE_REPORT';

/* ============================================================================
   SYSTEM CONFIGURATION
   ============================================================================ */
INSERT INTO dbo.AttendancePolicies (PolicyVersion, ShiftStartTime, GracePeriodMinutes, LateThresholdMinutes, HalfDayThresholdHours, OvertimeRules, Status, PublishedAt, PublishedByUserId) VALUES
(1, '09:00', 15, 30, 4.0, N'Time and a half after 8 hours daily; double time after 12 hours.', N'Published', SYSUTCDATETIME(), (SELECT UserId FROM dbo.Users WHERE Username = N'admin'));

INSERT INTO dbo.LeavePolicies (PolicyVersion, AnnualLeaveDays, SickLeaveDays, CarryForwardMaxDays, CarryForwardRules, ApprovalLevels, Status, PublishedAt, PublishedByUserId) VALUES
(1, 15, 9, 0, N'Casual 0.75/mo (max 9/yr), Earned 1.25/mo (max 15/yr), Sick 0.75/mo (max 9/yr). Floater 2/yr (max 1 per 6 months). Bereavement & Paternity: 5 days each.', 2, N'Published', SYSUTCDATETIME(), (SELECT UserId FROM dbo.Users WHERE Username = N'admin'));

INSERT INTO dbo.LeavePolicyRules (LeavePolicyId, LeaveTypeCode, LeaveTypeName, MaxDaysPerYear, DisplayOrder) VALUES
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'CASUAL',     N'Casual Leave',       9,  1),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'EARNED',     N'Earned Leave',      15,  2),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'SICK',       N'Sick Leave',         9,  3),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'FLOATER',    N'Floater Holiday',    2,  4),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'BEREAVEMENT',N'Bereavement Leave',  5,  5),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'PATERNITY',  N'Paternity Leave',    5,  6);

INSERT INTO dbo.SecurityPolicies (PolicyVersion, PasswordExpiryDays, MinPasswordLength, MfaEnforcement, SessionTimeoutMinutes, Status, UpdatedByUserId) VALUES
(1, 90, 12, 1, 30, N'Published', (SELECT UserId FROM dbo.Users WHERE Username = N'admin'));

INSERT INTO dbo.SystemSettings (SettingKey, SettingValue, SettingGroup, DataType, Description) VALUES
(N'App.OrganizationName',     N'Acme Corporation',              N'General',       N'String',  N'Organization display name'),
(N'App.DefaultTimeZone',     N'Asia/Kolkata',                  N'General',       N'String',  N'Default organization timezone'),
(N'Notification.EmailEnabled',N'true',                          N'Notification',  N'Boolean', N'Global email notifications'),
(N'Notification.TeamsEnabled',N'true',                          N'Notification',  N'Boolean', N'Global Teams notifications'),
(N'Notification.Frequency',  N'Immediate',                     N'Notification',  N'String',  N'Default notification frequency');

INSERT INTO dbo.IntegrationConfigurations (IntegrationCode, IntegrationName, IsConnected, ConfigurationJson, LastTestedAt, LastTestStatus, UpdatedByUserId) VALUES
(N'AZURE_AD_SSO', N'Azure Active Directory SSO', 1,
 N'{"tenantId":"a1b2c3d4-e5f6-7890-abcd-ef1234567890","clientId":"8f7e6d5c-4b3a-2918-7654-3210fedcba98","redirectUri":"https://workforce.company.com/auth/callback"}',
 '2026-06-01T10:00:00', N'Success', (SELECT UserId FROM dbo.Users WHERE Username = N'admin')),
(N'MS_TEAMS', N'Microsoft Teams Integration', 1,
 N'{"webhookUrl":"https://outlook.office.com/webhook/abc123/workforce-notifications","channel":"#workforce-alerts","appStatus":"connected"}',
 '2026-06-02T08:00:00', N'Success', (SELECT UserId FROM dbo.Users WHERE Username = N'admin'));

/* ============================================================================
   AUDIT LOG SAMPLE
   ============================================================================ */
INSERT INTO dbo.AuditLogs (UserId, Action, EntityType, EntityId, OldValuesJson, NewValuesJson, IpAddress) VALUES
((SELECT UserId FROM dbo.Users WHERE Username = N'admin'), N'UPDATE', N'RolePermissions', NULL,
 NULL, N'{"role":"Admin","module":"User Management","action":"Approve","granted":true}', N'192.168.1.1'),
((SELECT UserId FROM dbo.Users WHERE Username = N'abiswas'), N'CREATE', N'LeaveRequests', NULL,
 NULL, N'{"employeeCode":"EMP-1001","startDate":"2026-06-10","endDate":"2026-06-12"}', N'192.168.1.10'),
((SELECT UserId FROM dbo.Users WHERE Username = N'diyer'), N'UPDATE', N'SecurityPolicies', 1,
 N'{"mfaEnforcement":false}', N'{"mfaEnforcement":true}', N'192.168.1.1');

PRINT 'Seed data loaded successfully.';
PRINT 'Default login: Ankit.Biswas@nmrk.com / Admin@123 (update PasswordHash before production)';
GO
