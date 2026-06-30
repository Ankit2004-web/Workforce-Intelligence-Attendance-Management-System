/*
================================================================================
  WFIMS - Script: 05_ChangeRequest_Migration.sql
  Applies change-request updates to existing databases:
  - Employee employment type & working shift on employee record
  - Configurable leave policy rules
  - Remove super-admin role and shift module from RBAC
  - Portal test users with BCrypt password hashes
================================================================================
*/
USE WFIMS;
GO

SET NOCOUNT ON;

/* ============================================================================
   EMPLOYEES: EmploymentType + WorkingShiftTemplateId
   ============================================================================ */
IF COL_LENGTH('dbo.Employees', 'EmploymentType') IS NULL
BEGIN
    ALTER TABLE dbo.Employees
    ADD EmploymentType NVARCHAR(20) NOT NULL
        CONSTRAINT DF_Employees_EmploymentType_Mig DEFAULT (N'Full-Time');

    ALTER TABLE dbo.Employees
    ADD CONSTRAINT CK_Employees_EmploymentType
        CHECK (EmploymentType IN (N'Intern', N'Full-Time', N'Contractor'));
END
GO

IF COL_LENGTH('dbo.Employees', 'WorkingShiftTemplateId') IS NULL
BEGIN
    ALTER TABLE dbo.Employees
    ADD WorkingShiftTemplateId BIGINT NULL;

    ALTER TABLE dbo.Employees
    ADD CONSTRAINT FK_Employees_WorkingShift
        FOREIGN KEY (WorkingShiftTemplateId) REFERENCES dbo.ShiftTemplates (ShiftTemplateId);
END
GO

/* ============================================================================
   LEAVE POLICY RULES
   ============================================================================ */
IF OBJECT_ID(N'dbo.LeavePolicyRules', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.LeavePolicyRules
    (
        LeavePolicyRuleId   BIGINT          IDENTITY(1,1)   NOT NULL,
        LeavePolicyId       BIGINT          NOT NULL,
        LeaveTypeCode       NVARCHAR(50)    NOT NULL,
        LeaveTypeName       NVARCHAR(100)   NOT NULL,
        MaxDaysPerYear      DECIMAL(5,1)    NULL,
        IsActive            BIT             NOT NULL        CONSTRAINT DF_LeavePolicyRules_IsActive DEFAULT (1),
        DisplayOrder        INT             NOT NULL        CONSTRAINT DF_LeavePolicyRules_DisplayOrder DEFAULT (0),
        CONSTRAINT PK_LeavePolicyRules PRIMARY KEY CLUSTERED (LeavePolicyRuleId),
        CONSTRAINT UQ_LeavePolicyRules_Type UNIQUE (LeavePolicyId, LeaveTypeCode),
        CONSTRAINT FK_LeavePolicyRules_Policy FOREIGN KEY (LeavePolicyId) REFERENCES dbo.LeavePolicies (LeavePolicyId)
    );
END
GO

DECLARE @PublishedPolicyId BIGINT = (
    SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published' ORDER BY PolicyVersion DESC
);

IF @PublishedPolicyId IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM dbo.LeavePolicyRules WHERE LeavePolicyId = @PublishedPolicyId)
BEGIN
    INSERT INTO dbo.LeavePolicyRules (LeavePolicyId, LeaveTypeCode, LeaveTypeName, MaxDaysPerYear, DisplayOrder) VALUES
    (@PublishedPolicyId, N'SICK',     N'Sick Leave',     NULL, 1),
    (@PublishedPolicyId, N'CASUAL',   N'Casual Leave',   NULL, 2),
    (@PublishedPolicyId, N'EARNED',   N'Earned Leave',   NULL, 3),
    (@PublishedPolicyId, N'ANNUAL',   N'Annual Leave',   20,   4),
    (@PublishedPolicyId, N'PERSONAL', N'Personal Leave',  5,   5);
END
GO

/* ============================================================================
   RBAC: Remove shift module and super-admin role
   ============================================================================ */
DELETE rp
FROM dbo.RolePermissions rp
JOIN dbo.Roles r ON rp.RoleId = r.RoleId
WHERE r.RoleCode = N'super-admin';

DELETE ur
FROM dbo.UserRoles ur
JOIN dbo.Roles r ON ur.RoleId = r.RoleId
WHERE r.RoleCode = N'super-admin';

DELETE FROM dbo.Roles WHERE RoleCode = N'super-admin';

DELETE rp
FROM dbo.RolePermissions rp
JOIN dbo.Permissions p ON rp.PermissionId = p.PermissionId
JOIN dbo.Modules m ON p.ModuleId = m.ModuleId
WHERE m.ModuleCode = N'shift';

DELETE p
FROM dbo.Permissions p
JOIN dbo.Modules m ON p.ModuleId = m.ModuleId
WHERE m.ModuleCode = N'shift';

DELETE FROM dbo.Modules WHERE ModuleCode = N'shift';
GO

/* ============================================================================
   PORTAL TEST USERS (BCrypt hashes — change after first login in production)
   ============================================================================ */
DECLARE @AdminHash    NVARCHAR(512) = N'$2a$11$apVr0U9RQ10XkTpfiscpauKEiGMp26F2hpw.n6qfQg1BFJlDfbpl.';
DECLARE @HrHash       NVARCHAR(512) = N'$2a$11$G5ljZf8Pb6JOvRe4ILgwS.tmXVizzzFp2uZr3mbUZOUsIrireEPlm';
DECLARE @ManagerHash  NVARCHAR(512) = N'$2a$11$8wyLYX1dpEbQjL.e9rzQt.cIcjx6N.ndgMrppFIeQEuQ/yH1bBLlK';
DECLARE @EmployeeHash NVARCHAR(512) = N'$2a$11$vRjV6H9r7B1lIf7NpH.cLuYf5ME3NzkoQrZShPEaVHhSLeT4Fz/qm';

UPDATE dbo.Users SET PasswordHash = @AdminHash WHERE Username = N'admin';

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'hr')
BEGIN
    INSERT INTO dbo.Users (Username, Email, PasswordHash, FirstName, LastName, Phone, Status)
    VALUES (N'hr', N'hr@nmrk.com', @HrHash, N'HR', N'User', N'+91 90000 00001', N'Active');
END
ELSE
    UPDATE dbo.Users SET PasswordHash = @HrHash WHERE Username = N'hr';

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'manager')
BEGIN
    INSERT INTO dbo.Users (Username, Email, PasswordHash, FirstName, LastName, Phone, Status)
    VALUES (N'manager', N'manager@nmrk.com', @ManagerHash, N'Manager', N'User', N'+91 90000 00002', N'Active');
END
ELSE
    UPDATE dbo.Users SET PasswordHash = @ManagerHash WHERE Username = N'manager';

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'employee')
BEGIN
    INSERT INTO dbo.Users (Username, Email, PasswordHash, FirstName, LastName, Phone, Status)
    VALUES (N'employee', N'employee@nmrk.com', @EmployeeHash, N'Employee', N'User', N'+91 90000 00003', N'Active');
END
ELSE
    UPDATE dbo.Users SET PasswordHash = @EmployeeHash WHERE Username = N'employee';

DECLARE @AdminUserId BIGINT = (SELECT UserId FROM dbo.Users WHERE Username = N'admin');

INSERT INTO dbo.UserRoles (UserId, RoleId, AssignedByUserId)
SELECT u.UserId, r.RoleId, @AdminUserId
FROM dbo.Users u
JOIN dbo.Roles r ON r.RoleCode = CASE u.Username
    WHEN N'admin' THEN N'admin'
    WHEN N'hr' THEN N'hr'
    WHEN N'manager' THEN N'manager'
    WHEN N'employee' THEN N'employee'
END
WHERE u.Username IN (N'admin', N'hr', N'manager', N'employee')
  AND NOT EXISTS (
      SELECT 1 FROM dbo.UserRoles ur
      WHERE ur.UserId = u.UserId AND ur.RoleId = r.RoleId
  );
GO

/* ============================================================================
   EMPLOYEE WORKING SHIFTS (integrated into employee record)
   ============================================================================ */
UPDATE e
SET WorkingShiftTemplateId = st.ShiftTemplateId,
    EmploymentType = COALESCE(NULLIF(e.EmploymentType, N''), N'Full-Time')
FROM dbo.Employees e
JOIN dbo.ShiftTemplates st ON st.TemplateCode = CASE e.EmployeeCode
    WHEN N'EMP001' THEN N'GENERAL'
    WHEN N'EMP-1001' THEN N'MORNING'
    WHEN N'EMP-1002' THEN N'MORNING'
    WHEN N'EMP-1003' THEN N'GENERAL'
    WHEN N'EMP-1007' THEN N'NIGHT'
    ELSE N'GENERAL'
END
WHERE e.WorkingShiftTemplateId IS NULL;
GO

PRINT 'Change request migration completed.';
GO
