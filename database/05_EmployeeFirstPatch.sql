/*
================================================================================
  WFIMS - Script: 05_EmployeeFirstPatch.sql
  Adds employee records for portal users + Ankush (manager) / Niraj (employee)
  Safe to run on an existing WFIMS database (idempotent where possible).
================================================================================
*/
USE WFIMS;
GO

SET NOCOUNT ON;

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'ankush')
BEGIN
    DECLARE @ManagerHash NVARCHAR(512) = N'$2a$11$8wyLYX1dpEbQjL.e9rzQt.cIcjx6N.ndgMrppFIeQEuQ/yH1bBLlK';
    DECLARE @EmployeeHash NVARCHAR(512) = N'$2a$11$vRjV6H9r7B1lIf7NpH.cLuYf5ME3NzkoQrZShPEaVHhSLeT4Fz/qm';

    INSERT INTO dbo.Users (Username, Email, PasswordHash, FirstName, LastName, Phone, Status, IsTwoFactorEnabled, LastLoginAt) VALUES
    (N'ankush', N'Ankush.Biswas@nmrk.com', @ManagerHash, N'Ankush', N'Biswas', N'+91 98765 44001', N'Active', 0, SYSUTCDATETIME()),
    (N'niraj',  N'niraj.kumar@nmrk.com',   @EmployeeHash, N'Niraj',  N'Kumar',  N'+91 98765 44002', N'Active', 0, SYSUTCDATETIME());

    INSERT INTO dbo.UserRoles (UserId, RoleId, AssignedByUserId)
    SELECT u.UserId, r.RoleId, (SELECT TOP 1 UserId FROM dbo.Users WHERE Username = N'admin')
    FROM dbo.Users u
    JOIN dbo.Roles r ON r.RoleCode = CASE u.Username WHEN N'ankush' THEN N'manager' WHEN N'niraj' THEN N'employee' END
    WHERE u.Username IN (N'ankush', N'niraj');
END

INSERT INTO dbo.Employees (UserId, EmployeeCode, FirstName, LastName, Email, Phone, DepartmentId, LocationId, JoiningDate, EmploymentStatus, EmploymentType, WorkingShiftTemplateId, JobTitle)
SELECT u.UserId, v.EmployeeCode, v.FirstName, v.LastName, v.Email, v.Phone, d.DepartmentId, l.LocationId, v.JoiningDate, N'Active', N'Full-Time', st.ShiftTemplateId, v.JobTitle
FROM (VALUES
    (N'admin',    N'EMP-ADMIN',    N'System',  N'Admin',   N'admin@nmrk.com',       N'+91 98765 43200', N'TECH', N'BLR', '2019-01-01', N'GENERAL_TECH', N'System Administrator'),
    (N'hr',       N'EMP-HR',       N'HR',      N'User',    N'hr@nmrk.com',          N'+91 90000 00001', N'HR',   N'BLR', '2020-03-01', N'GENERAL',      N'HR Business Partner'),
    (N'manager',  N'EMP-MGR',      N'Manager', N'User',    N'manager@nmrk.com',     N'+91 90000 00002', N'TECH', N'BLR', '2021-01-01', N'GENERAL_TECH', N'Engineering Manager'),
    (N'ankush',   N'NWM-MGR-001',  N'Ankush',  N'Biswas',  N'Ankush.Biswas@nmrk.com', N'+91 98765 44001', N'TECH', N'BLR', '2018-06-01', N'GENERAL_TECH', N'Engineering Manager'),
    (N'niraj',    N'NWM-EMP-001',  N'Niraj',   N'Kumar',   N'niraj.kumar@nmrk.com',   N'+91 98765 44002', N'TECH', N'BLR', '2024-01-15', N'GENERAL_TECH', N'Software Engineer')
) AS v(Username, EmployeeCode, FirstName, LastName, Email, Phone, DeptCode, LocCode, JoiningDate, ShiftCode, JobTitle)
JOIN dbo.Users u ON u.Username = v.Username
JOIN dbo.Departments d ON d.DepartmentCode = v.DeptCode
JOIN dbo.Locations l ON l.LocationCode = v.LocCode
JOIN dbo.ShiftTemplates st ON st.TemplateCode = v.ShiftCode
WHERE NOT EXISTS (SELECT 1 FROM dbo.Employees e WHERE e.EmployeeCode = v.EmployeeCode);

UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'NWM-MGR-001'
WHERE e.EmployeeCode = N'NWM-EMP-001' AND e.ManagerId IS NULL;

UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'EMP001'
WHERE e.EmployeeCode IN (N'EMP-ADMIN', N'EMP-MGR') AND e.ManagerId IS NULL;

UPDATE e SET ManagerId = mgr.EmployeeId
FROM dbo.Employees e
JOIN dbo.Employees mgr ON mgr.EmployeeCode = N'EMP001'
WHERE e.EmployeeCode IN (N'EMP-1001', N'EMP-1002', N'EMP-1006', N'EMP-1010', N'EMP-HR') AND e.ManagerId IS NULL;

PRINT 'Employee-first role patch applied.';

-- Ensure Ankit Biswas admin login: Ankit.Biswas@nmrk.com / Admin@123
DECLARE @AdminHashPatch NVARCHAR(512) = N'$2a$11$apVr0U9RQ10XkTpfiscpauKEiGMp26F2hpw.n6qfQg1BFJlDfbpl.';
UPDATE dbo.Users
SET PasswordHash = @AdminHashPatch
WHERE Username = N'abiswas' OR Email = N'Ankit.Biswas@nmrk.com';

UPDATE ur SET ur.IsActive = 0, ur.EffectiveTo = CAST(GETUTCDATE() AS DATE)
FROM dbo.UserRoles ur
JOIN dbo.Users u ON u.UserId = ur.UserId
JOIN dbo.Roles r ON r.RoleId = ur.RoleId
WHERE (u.Username = N'abiswas' OR u.Email = N'Ankit.Biswas@nmrk.com')
  AND ur.IsActive = 1
  AND r.RoleCode <> N'admin';

IF NOT EXISTS (
    SELECT 1
    FROM dbo.UserRoles ur
    JOIN dbo.Users u ON u.UserId = ur.UserId
    JOIN dbo.Roles r ON r.RoleId = ur.RoleId
    WHERE (u.Username = N'abiswas' OR u.Email = N'Ankit.Biswas@nmrk.com')
      AND r.RoleCode = N'admin'
      AND ur.IsActive = 1
)
BEGIN
    INSERT INTO dbo.UserRoles (UserId, RoleId, AssignedByUserId, EffectiveFrom, IsActive, AssignedAt)
    SELECT u.UserId, r.RoleId, u.UserId, CAST(GETUTCDATE() AS DATE), 1, SYSUTCDATETIME()
    FROM dbo.Users u
    CROSS JOIN dbo.Roles r
    WHERE (u.Username = N'abiswas' OR u.Email = N'Ankit.Biswas@nmrk.com')
      AND r.RoleCode = N'admin';
END

-- Priya Sharma HR login: priya.sharma@nmrk.com / Hr@123
DECLARE @HrHashPatch NVARCHAR(512) = N'$2a$11$G5ljZf8Pb6JOvRe4ILgwS.tmXVizzzFp2uZr3mbUZOUsIrireEPlm';
UPDATE dbo.Users
SET PasswordHash = @HrHashPatch
WHERE Username = N'psharma' OR Email = N'priya.sharma@nmrk.com';

-- Neha Gupta manager login: neha.gupta@nmrk.com / Manager@123
DECLARE @ManagerHashPatch NVARCHAR(512) = N'$2a$11$8wyLYX1dpEbQjL.e9rzQt.cIcjx6N.ndgMrppFIeQEuQ/yH1bBLlK';
UPDATE dbo.Users
SET PasswordHash = @ManagerHashPatch
WHERE Username = N'ngupta' OR Email = N'neha.gupta@nmrk.com';

-- Rahul Mehta employee login: rahul.mehta@nmrk.com / Employee@123
DECLARE @EmployeeHashPatch NVARCHAR(512) = N'$2a$11$vRjV6H9r7B1lIf7NpH.cLuYf5ME3NzkoQrZShPEaVHhSLeT4Fz/qm';
UPDATE dbo.Users
SET PasswordHash = @EmployeeHashPatch
WHERE Username = N'rmehta' OR Email = N'rahul.mehta@nmrk.com';
GO
