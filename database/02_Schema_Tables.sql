/*
================================================================================
  WFIMS - Script: 02_Schema_Tables.sql
  Creates all tables, primary keys, foreign keys, and check constraints
================================================================================
*/
USE WFIMS;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

/* ============================================================================
   ORGANIZATION
   ============================================================================ */

CREATE TABLE dbo.Departments
(
    DepartmentId        BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Departments_PublicId DEFAULT (NEWSEQUENTIALID()),
    DepartmentCode      NVARCHAR(20)    NOT NULL,
    DepartmentName      NVARCHAR(100)   NOT NULL,
    Description         NVARCHAR(500)   NULL,
    IsActive            BIT             NOT NULL        CONSTRAINT DF_Departments_IsActive DEFAULT (1),
    IsDeleted           BIT             NOT NULL        CONSTRAINT DF_Departments_IsDeleted DEFAULT (0),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Departments_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CreatedByUserId     BIGINT          NULL,
    UpdatedAt           DATETIME2(3)    NULL,
    UpdatedByUserId     BIGINT          NULL,
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_Departments PRIMARY KEY CLUSTERED (DepartmentId),
    CONSTRAINT UQ_Departments_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_Departments_Code UNIQUE (DepartmentCode)
);
GO

CREATE TABLE dbo.Locations
(
    LocationId          BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Locations_PublicId DEFAULT (NEWSEQUENTIALID()),
    LocationCode        NVARCHAR(20)    NOT NULL,
    LocationName        NVARCHAR(100)   NOT NULL,
    TimeZoneId          NVARCHAR(64)    NOT NULL        CONSTRAINT DF_Locations_TimeZone DEFAULT (N'UTC'),
    IsActive            BIT             NOT NULL        CONSTRAINT DF_Locations_IsActive DEFAULT (1),
    IsDeleted           BIT             NOT NULL        CONSTRAINT DF_Locations_IsDeleted DEFAULT (0),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Locations_CreatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_Locations PRIMARY KEY CLUSTERED (LocationId),
    CONSTRAINT UQ_Locations_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_Locations_Code UNIQUE (LocationCode)
);
GO

CREATE TABLE dbo.Teams
(
    TeamId              BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Teams_PublicId DEFAULT (NEWSEQUENTIALID()),
    TeamCode            NVARCHAR(20)    NOT NULL,
    TeamName            NVARCHAR(100)   NOT NULL,
    DepartmentId        BIGINT          NULL,
    IsActive            BIT             NOT NULL        CONSTRAINT DF_Teams_IsActive DEFAULT (1),
    IsDeleted           BIT             NOT NULL        CONSTRAINT DF_Teams_IsDeleted DEFAULT (0),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Teams_CreatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_Teams PRIMARY KEY CLUSTERED (TeamId),
    CONSTRAINT UQ_Teams_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_Teams_Code UNIQUE (TeamCode),
    CONSTRAINT FK_Teams_Departments FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments (DepartmentId)
);
GO

/* ============================================================================
   IDENTITY & RBAC
   ============================================================================ */

CREATE TABLE dbo.Users
(
    UserId              BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Users_PublicId DEFAULT (NEWSEQUENTIALID()),
    Username            NVARCHAR(64)    NOT NULL,
    Email               NVARCHAR(256)   NOT NULL,
    PasswordHash        NVARCHAR(512)   NOT NULL,
    PasswordSalt        NVARCHAR(128)   NULL,
    FirstName           NVARCHAR(100)   NOT NULL,
    LastName            NVARCHAR(100)   NOT NULL,
    Phone               NVARCHAR(30)    NULL,
    ProfilePictureUrl   NVARCHAR(MAX)   NULL,
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_Users_Status DEFAULT (N'Active'),
    IsTwoFactorEnabled  BIT             NOT NULL        CONSTRAINT DF_Users_2FA DEFAULT (0),
    LastLoginAt         DATETIME2(3)    NULL,
    FailedLoginAttempts INT             NOT NULL        CONSTRAINT DF_Users_FailedLogin DEFAULT (0),
    LockedUntil         DATETIME2(3)    NULL,
    IsDeleted           BIT             NOT NULL        CONSTRAINT DF_Users_IsDeleted DEFAULT (0),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Users_CreatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedAt           DATETIME2(3)    NULL,
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_Users PRIMARY KEY CLUSTERED (UserId),
    CONSTRAINT UQ_Users_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_Users_Username UNIQUE (Username),
    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT CK_Users_Status CHECK (Status IN (N'Active', N'Inactive', N'Locked'))
);
GO

CREATE TABLE dbo.Roles
(
    RoleId              BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Roles_PublicId DEFAULT (NEWSEQUENTIALID()),
    RoleCode            NVARCHAR(50)    NOT NULL,
    RoleName            NVARCHAR(100)   NOT NULL,
    Description         NVARCHAR(500)   NULL,
    IsSystemRole        BIT             NOT NULL        CONSTRAINT DF_Roles_IsSystem DEFAULT (0),
    IsActive            BIT             NOT NULL        CONSTRAINT DF_Roles_IsActive DEFAULT (1),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Roles_CreatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_Roles PRIMARY KEY CLUSTERED (RoleId),
    CONSTRAINT UQ_Roles_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_Roles_Code UNIQUE (RoleCode)
);
GO

CREATE TABLE dbo.Modules
(
    ModuleId            BIGINT          IDENTITY(1,1)   NOT NULL,
    ModuleCode          NVARCHAR(50)    NOT NULL,
    ModuleName          NVARCHAR(100)   NOT NULL,
    DisplayOrder        INT             NOT NULL        CONSTRAINT DF_Modules_Order DEFAULT (0),
    IsActive            BIT             NOT NULL        CONSTRAINT DF_Modules_IsActive DEFAULT (1),
    CONSTRAINT PK_Modules PRIMARY KEY CLUSTERED (ModuleId),
    CONSTRAINT UQ_Modules_Code UNIQUE (ModuleCode)
);
GO

CREATE TABLE dbo.PermissionActions
(
    PermissionActionId  BIGINT          IDENTITY(1,1)   NOT NULL,
    ActionCode          NVARCHAR(20)    NOT NULL,
    ActionName          NVARCHAR(50)    NOT NULL,
    CONSTRAINT PK_PermissionActions PRIMARY KEY CLUSTERED (PermissionActionId),
    CONSTRAINT UQ_PermissionActions_Code UNIQUE (ActionCode)
);
GO

CREATE TABLE dbo.Permissions
(
    PermissionId        BIGINT          IDENTITY(1,1)   NOT NULL,
    ModuleId            BIGINT          NOT NULL,
    PermissionActionId  BIGINT          NOT NULL,
    PermissionCode      AS (CONCAT(ModuleId, N':', PermissionActionId)) PERSISTED,
    CONSTRAINT PK_Permissions PRIMARY KEY CLUSTERED (PermissionId),
    CONSTRAINT UQ_Permissions_Module_Action UNIQUE (ModuleId, PermissionActionId),
    CONSTRAINT FK_Permissions_Modules FOREIGN KEY (ModuleId) REFERENCES dbo.Modules (ModuleId),
    CONSTRAINT FK_Permissions_Actions FOREIGN KEY (PermissionActionId) REFERENCES dbo.PermissionActions (PermissionActionId)
);
GO

CREATE TABLE dbo.RolePermissions
(
    RolePermissionId    BIGINT          IDENTITY(1,1)   NOT NULL,
    RoleId              BIGINT          NOT NULL,
    PermissionId        BIGINT          NOT NULL,
    IsGranted           BIT             NOT NULL        CONSTRAINT DF_RolePermissions_Granted DEFAULT (1),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_RolePermissions_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_RolePermissions PRIMARY KEY CLUSTERED (RolePermissionId),
    CONSTRAINT UQ_RolePermissions UNIQUE (RoleId, PermissionId),
    CONSTRAINT FK_RolePermissions_Roles FOREIGN KEY (RoleId) REFERENCES dbo.Roles (RoleId),
    CONSTRAINT FK_RolePermissions_Permissions FOREIGN KEY (PermissionId) REFERENCES dbo.Permissions (PermissionId)
);
GO

CREATE TABLE dbo.UserRoles
(
    UserRoleId          BIGINT          IDENTITY(1,1)   NOT NULL,
    UserId              BIGINT          NOT NULL,
    RoleId              BIGINT          NOT NULL,
    EffectiveFrom       DATE            NOT NULL        CONSTRAINT DF_UserRoles_EffectiveFrom DEFAULT (CAST(SYSUTCDATETIME() AS DATE)),
    EffectiveTo         DATE            NULL,
    IsActive            BIT             NOT NULL        CONSTRAINT DF_UserRoles_IsActive DEFAULT (1),
    AssignedAt          DATETIME2(3)    NOT NULL        CONSTRAINT DF_UserRoles_AssignedAt DEFAULT (SYSUTCDATETIME()),
    AssignedByUserId    BIGINT          NULL,
    CONSTRAINT PK_UserRoles PRIMARY KEY CLUSTERED (UserRoleId),
    CONSTRAINT FK_UserRoles_Users FOREIGN KEY (UserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT FK_UserRoles_Roles FOREIGN KEY (RoleId) REFERENCES dbo.Roles (RoleId),
    CONSTRAINT CK_UserRoles_EffectiveDates CHECK (EffectiveTo IS NULL OR EffectiveTo >= EffectiveFrom)
);
GO

CREATE TABLE dbo.UserLoginActivities
(
    LoginActivityId     BIGINT          IDENTITY(1,1)   NOT NULL,
    UserId              BIGINT          NOT NULL,
    LoginAt             DATETIME2(3)    NOT NULL        CONSTRAINT DF_UserLoginActivities_LoginAt DEFAULT (SYSUTCDATETIME()),
    IpAddress           NVARCHAR(45)    NULL,
    UserAgent           NVARCHAR(500)   NULL,
    DeviceInfo          NVARCHAR(200)   NULL,
    LocationInfo        NVARCHAR(200)   NULL,
    Status              NVARCHAR(20)    NOT NULL,
    FailureReason       NVARCHAR(200)   NULL,
    CONSTRAINT PK_UserLoginActivities PRIMARY KEY CLUSTERED (LoginActivityId),
    CONSTRAINT FK_UserLoginActivities_Users FOREIGN KEY (UserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_UserLoginActivities_Status CHECK (Status IN (N'Success', N'Failed', N'Locked'))
);
GO

/* ============================================================================
   EMPLOYEES
   ============================================================================ */

CREATE TABLE dbo.Employees
(
    EmployeeId          BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Employees_PublicId DEFAULT (NEWSEQUENTIALID()),
    UserId              BIGINT          NULL,
    EmployeeCode        NVARCHAR(20)    NOT NULL,
    FirstName           NVARCHAR(100)   NOT NULL,
    LastName            NVARCHAR(100)   NOT NULL,
    Email               NVARCHAR(256)   NOT NULL,
    Phone               NVARCHAR(30)    NULL,
    DateOfBirth         DATE            NULL,
    Gender              NVARCHAR(20)    NULL,
    DepartmentId        BIGINT          NOT NULL,
    LocationId          BIGINT          NULL,
    ManagerId           BIGINT          NULL,
    JoiningDate         DATE            NOT NULL,
    EmploymentStatus    NVARCHAR(20)    NOT NULL        CONSTRAINT DF_Employees_Status DEFAULT (N'Active'),
    EmploymentType      NVARCHAR(20)    NOT NULL        CONSTRAINT DF_Employees_EmploymentType DEFAULT (N'Full-Time'),
    WorkingShiftTemplateId BIGINT       NULL,
    JobTitle            NVARCHAR(100)   NULL,
    IsDeleted           BIT             NOT NULL        CONSTRAINT DF_Employees_IsDeleted DEFAULT (0),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Employees_CreatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedAt           DATETIME2(3)    NULL,
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_Employees PRIMARY KEY CLUSTERED (EmployeeId),
    CONSTRAINT UQ_Employees_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_Employees_Code UNIQUE (EmployeeCode),
    CONSTRAINT UQ_Employees_Email UNIQUE (Email),
    CONSTRAINT UQ_Employees_UserId UNIQUE (UserId),
    CONSTRAINT FK_Employees_Users FOREIGN KEY (UserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT FK_Employees_Departments FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments (DepartmentId),
    CONSTRAINT FK_Employees_Locations FOREIGN KEY (LocationId) REFERENCES dbo.Locations (LocationId),
    CONSTRAINT FK_Employees_Manager FOREIGN KEY (ManagerId) REFERENCES dbo.Employees (EmployeeId),
    CONSTRAINT CK_Employees_Status CHECK (EmploymentStatus IN (N'Active', N'Inactive', N'On Leave', N'Probation', N'Terminated')),
    CONSTRAINT CK_Employees_EmploymentType CHECK (EmploymentType IN (N'Intern', N'Full-Time', N'Contractor'))
);
GO

CREATE TABLE dbo.EmployeeTeams
(
    EmployeeTeamId      BIGINT          IDENTITY(1,1)   NOT NULL,
    EmployeeId          BIGINT          NOT NULL,
    TeamId              BIGINT          NOT NULL,
    AssignedAt          DATETIME2(3)    NOT NULL        CONSTRAINT DF_EmployeeTeams_AssignedAt DEFAULT (SYSUTCDATETIME()),
    IsPrimary           BIT             NOT NULL        CONSTRAINT DF_EmployeeTeams_IsPrimary DEFAULT (0),
    CONSTRAINT PK_EmployeeTeams PRIMARY KEY CLUSTERED (EmployeeTeamId),
    CONSTRAINT UQ_EmployeeTeams UNIQUE (EmployeeId, TeamId),
    CONSTRAINT FK_EmployeeTeams_Employees FOREIGN KEY (EmployeeId) REFERENCES dbo.Employees (EmployeeId),
    CONSTRAINT FK_EmployeeTeams_Teams FOREIGN KEY (TeamId) REFERENCES dbo.Teams (TeamId)
);
GO

/* ============================================================================
   SHIFT MANAGEMENT
   ============================================================================ */

CREATE TABLE dbo.ShiftTemplates
(
    ShiftTemplateId     BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_ShiftTemplates_PublicId DEFAULT (NEWSEQUENTIALID()),
    TemplateCode        NVARCHAR(30)    NOT NULL,
    TemplateName        NVARCHAR(100)   NOT NULL,
    StartTime           TIME(0)         NOT NULL,
    EndTime             TIME(0)         NOT NULL,
    BreakMinutes        INT             NOT NULL        CONSTRAINT DF_ShiftTemplates_Break DEFAULT (60),
    IsOvernight         BIT             NOT NULL        CONSTRAINT DF_ShiftTemplates_Overnight DEFAULT (0),
    ColorHex            NVARCHAR(7)     NULL,
    IsActive            BIT             NOT NULL        CONSTRAINT DF_ShiftTemplates_IsActive DEFAULT (1),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_ShiftTemplates_CreatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_ShiftTemplates PRIMARY KEY CLUSTERED (ShiftTemplateId),
    CONSTRAINT UQ_ShiftTemplates_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_ShiftTemplates_Code UNIQUE (TemplateCode)
);
GO

ALTER TABLE dbo.Employees
ADD CONSTRAINT FK_Employees_WorkingShift
    FOREIGN KEY (WorkingShiftTemplateId) REFERENCES dbo.ShiftTemplates (ShiftTemplateId);
GO

CREATE TABLE dbo.ShiftHolidays
(
    ShiftHolidayId      BIGINT          IDENTITY(1,1)   NOT NULL,
    HolidayDate         DATE            NOT NULL,
    HolidayName         NVARCHAR(200)   NOT NULL,
    LocationId          BIGINT          NULL,
    IsOptional          BIT             NOT NULL        CONSTRAINT DF_ShiftHolidays_Optional DEFAULT (0),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_ShiftHolidays_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_ShiftHolidays PRIMARY KEY CLUSTERED (ShiftHolidayId),
    CONSTRAINT UQ_ShiftHolidays_Date_Location UNIQUE (HolidayDate, LocationId),
    CONSTRAINT FK_ShiftHolidays_Locations FOREIGN KEY (LocationId) REFERENCES dbo.Locations (LocationId)
);
GO

CREATE TABLE dbo.ShiftAssignments
(
    ShiftAssignmentId   BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_ShiftAssignments_PublicId DEFAULT (NEWSEQUENTIALID()),
    EmployeeId          BIGINT          NOT NULL,
    ShiftTemplateId     BIGINT          NOT NULL,
    EffectiveFrom       DATE            NOT NULL,
    EffectiveTo         DATE            NULL,
    AssignedByUserId    BIGINT          NULL,
    Notes               NVARCHAR(500)   NULL,
    IsActive            BIT             NOT NULL        CONSTRAINT DF_ShiftAssignments_IsActive DEFAULT (1),
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_ShiftAssignments_CreatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_ShiftAssignments PRIMARY KEY CLUSTERED (ShiftAssignmentId),
    CONSTRAINT UQ_ShiftAssignments_PublicId UNIQUE (PublicId),
    CONSTRAINT FK_ShiftAssignments_Employees FOREIGN KEY (EmployeeId) REFERENCES dbo.Employees (EmployeeId),
    CONSTRAINT FK_ShiftAssignments_Templates FOREIGN KEY (ShiftTemplateId) REFERENCES dbo.ShiftTemplates (ShiftTemplateId),
    CONSTRAINT FK_ShiftAssignments_AssignedBy FOREIGN KEY (AssignedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_ShiftAssignments_Dates CHECK (EffectiveTo IS NULL OR EffectiveTo >= EffectiveFrom)
);
GO

/* ============================================================================
   ATTENDANCE
   ============================================================================ */

CREATE TABLE dbo.AttendanceRecords
(
    AttendanceRecordId  BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_AttendanceRecords_PublicId DEFAULT (NEWSEQUENTIALID()),
    EmployeeId          BIGINT          NOT NULL,
    AttendanceDate      DATE            NOT NULL,
    ShiftTemplateId     BIGINT          NULL,
    CheckInTime         DATETIME2(3)    NULL,
    CheckOutTime        DATETIME2(3)    NULL,
    WorkMinutes         INT             NOT NULL        CONSTRAINT DF_AttendanceRecords_WorkMinutes DEFAULT (0),
    BreakMinutes        INT             NOT NULL        CONSTRAINT DF_AttendanceRecords_BreakMinutes DEFAULT (0),
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_AttendanceRecords_Status DEFAULT (N'Absent'),
    Source              NVARCHAR(30)    NULL,
    LateMinutes         INT             NOT NULL        CONSTRAINT DF_AttendanceRecords_Late DEFAULT (0),
    Notes               NVARCHAR(500)   NULL,
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_AttendanceRecords_CreatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedAt           DATETIME2(3)    NULL,
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_AttendanceRecords PRIMARY KEY CLUSTERED (AttendanceRecordId),
    CONSTRAINT UQ_AttendanceRecords_PublicId UNIQUE (PublicId),
    CONSTRAINT UQ_AttendanceRecords_Employee_Date UNIQUE (EmployeeId, AttendanceDate),
    CONSTRAINT FK_AttendanceRecords_Employees FOREIGN KEY (EmployeeId) REFERENCES dbo.Employees (EmployeeId),
    CONSTRAINT FK_AttendanceRecords_ShiftTemplates FOREIGN KEY (ShiftTemplateId) REFERENCES dbo.ShiftTemplates (ShiftTemplateId),
    CONSTRAINT CK_AttendanceRecords_Status CHECK (Status IN (N'Present', N'Late', N'Absent', N'Half Day', N'On Leave', N'Holiday'))
);
GO

CREATE TABLE dbo.AttendanceEvents
(
    AttendanceEventId   BIGINT          IDENTITY(1,1)   NOT NULL,
    AttendanceRecordId  BIGINT          NOT NULL,
    EventType           NVARCHAR(30)    NOT NULL,
    EventTime           DATETIME2(3)    NOT NULL,
    Source              NVARCHAR(30)    NOT NULL,
    IpAddress           NVARCHAR(45)    NULL,
    GeoLocation         NVARCHAR(200)   NULL,
    DeviceInfo          NVARCHAR(200)   NULL,
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_AttendanceEvents_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_AttendanceEvents PRIMARY KEY CLUSTERED (AttendanceEventId),
    CONSTRAINT FK_AttendanceEvents_Records FOREIGN KEY (AttendanceRecordId) REFERENCES dbo.AttendanceRecords (AttendanceRecordId),
    CONSTRAINT CK_AttendanceEvents_Type CHECK (EventType IN (N'CheckIn', N'CheckOut', N'BreakStart', N'BreakEnd', N'AutoCheckOut'))
);
GO

CREATE TABLE dbo.AttendanceCorrections
(
    AttendanceCorrectionId BIGINT       IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_AttendanceCorrections_PublicId DEFAULT (NEWSEQUENTIALID()),
    AttendanceRecordId  BIGINT          NOT NULL,
    RequestedByUserId   BIGINT          NOT NULL,
    RequestedChange     NVARCHAR(500)   NOT NULL,
    Reason              NVARCHAR(1000)  NOT NULL,
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_AttendanceCorrections_Status DEFAULT (N'Pending'),
    ReviewedByUserId    BIGINT          NULL,
    ReviewedAt          DATETIME2(3)    NULL,
    ReviewComments      NVARCHAR(500)   NULL,
    SubmittedAt         DATETIME2(3)    NOT NULL        CONSTRAINT DF_AttendanceCorrections_SubmittedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_AttendanceCorrections PRIMARY KEY CLUSTERED (AttendanceCorrectionId),
    CONSTRAINT UQ_AttendanceCorrections_PublicId UNIQUE (PublicId),
    CONSTRAINT FK_AttendanceCorrections_Records FOREIGN KEY (AttendanceRecordId) REFERENCES dbo.AttendanceRecords (AttendanceRecordId),
    CONSTRAINT FK_AttendanceCorrections_RequestedBy FOREIGN KEY (RequestedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT FK_AttendanceCorrections_ReviewedBy FOREIGN KEY (ReviewedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_AttendanceCorrections_Status CHECK (Status IN (N'Pending', N'Approved', N'Rejected', N'Cancelled'))
);
GO

/* ============================================================================
   LEAVE MANAGEMENT
   ============================================================================ */

CREATE TABLE dbo.LeaveTypes
(
    LeaveTypeId         BIGINT          IDENTITY(1,1)   NOT NULL,
    LeaveTypeCode       NVARCHAR(30)    NOT NULL,
    LeaveTypeName       NVARCHAR(100)   NOT NULL,
    IsPaid              BIT             NOT NULL        CONSTRAINT DF_LeaveTypes_IsPaid DEFAULT (1),
    MaxDaysPerYear      DECIMAL(5,1)    NULL,
    RequiresApproval    BIT             NOT NULL        CONSTRAINT DF_LeaveTypes_Approval DEFAULT (1),
    IsActive            BIT             NOT NULL        CONSTRAINT DF_LeaveTypes_IsActive DEFAULT (1),
    CONSTRAINT PK_LeaveTypes PRIMARY KEY CLUSTERED (LeaveTypeId),
    CONSTRAINT UQ_LeaveTypes_Code UNIQUE (LeaveTypeCode)
);
GO

CREATE TABLE dbo.LeaveBalances
(
    LeaveBalanceId      BIGINT          IDENTITY(1,1)   NOT NULL,
    EmployeeId          BIGINT          NOT NULL,
    LeaveTypeId         BIGINT          NOT NULL,
    BalanceYear         INT             NOT NULL,
    EntitledDays        DECIMAL(5,1)    NOT NULL        CONSTRAINT DF_LeaveBalances_Entitled DEFAULT (0),
    UsedDays            DECIMAL(5,1)    NOT NULL        CONSTRAINT DF_LeaveBalances_Used DEFAULT (0),
    PendingDays         DECIMAL(5,1)    NOT NULL        CONSTRAINT DF_LeaveBalances_Pending DEFAULT (0),
    CarriedForwardDays  DECIMAL(5,1)    NOT NULL        CONSTRAINT DF_LeaveBalances_Carried DEFAULT (0),
    UpdatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_LeaveBalances_UpdatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_LeaveBalances PRIMARY KEY CLUSTERED (LeaveBalanceId),
    CONSTRAINT UQ_LeaveBalances UNIQUE (EmployeeId, LeaveTypeId, BalanceYear),
    CONSTRAINT FK_LeaveBalances_Employees FOREIGN KEY (EmployeeId) REFERENCES dbo.Employees (EmployeeId),
    CONSTRAINT FK_LeaveBalances_LeaveTypes FOREIGN KEY (LeaveTypeId) REFERENCES dbo.LeaveTypes (LeaveTypeId),
    CONSTRAINT CK_LeaveBalances_NonNegative CHECK (EntitledDays >= 0 AND UsedDays >= 0 AND PendingDays >= 0)
);
GO

CREATE TABLE dbo.LeaveRequests
(
    LeaveRequestId      BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_LeaveRequests_PublicId DEFAULT (NEWSEQUENTIALID()),
    EmployeeId          BIGINT          NOT NULL,
    LeaveTypeId         BIGINT          NOT NULL,
    StartDate           DATE            NOT NULL,
    EndDate             DATE            NOT NULL,
    TotalDays           DECIMAL(5,1)    NOT NULL,
    Reason              NVARCHAR(1000)  NULL,
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_LeaveRequests_Status DEFAULT (N'Pending'),
    SubmittedAt         DATETIME2(3)    NOT NULL        CONSTRAINT DF_LeaveRequests_SubmittedAt DEFAULT (SYSUTCDATETIME()),
    ApprovedByUserId    BIGINT          NULL,
    ApprovedAt          DATETIME2(3)    NULL,
    RejectionReason     NVARCHAR(500)   NULL,
    RowVersion          ROWVERSION      NOT NULL,
    CONSTRAINT PK_LeaveRequests PRIMARY KEY CLUSTERED (LeaveRequestId),
    CONSTRAINT UQ_LeaveRequests_PublicId UNIQUE (PublicId),
    CONSTRAINT FK_LeaveRequests_Employees FOREIGN KEY (EmployeeId) REFERENCES dbo.Employees (EmployeeId),
    CONSTRAINT FK_LeaveRequests_LeaveTypes FOREIGN KEY (LeaveTypeId) REFERENCES dbo.LeaveTypes (LeaveTypeId),
    CONSTRAINT FK_LeaveRequests_ApprovedBy FOREIGN KEY (ApprovedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_LeaveRequests_Dates CHECK (EndDate >= StartDate),
    CONSTRAINT CK_LeaveRequests_Status CHECK (Status IN (N'Pending', N'Approved', N'Rejected', N'Cancelled', N'Escalated'))
);
GO

CREATE TABLE dbo.LeaveApprovalSteps
(
    LeaveApprovalStepId BIGINT          IDENTITY(1,1)   NOT NULL,
    LeaveRequestId      BIGINT          NOT NULL,
    ApprovalLevel       INT             NOT NULL,
    ApproverUserId      BIGINT          NOT NULL,
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_LeaveApprovalSteps_Status DEFAULT (N'Pending'),
    ActionAt            DATETIME2(3)    NULL,
    Comments            NVARCHAR(500)   NULL,
    CONSTRAINT PK_LeaveApprovalSteps PRIMARY KEY CLUSTERED (LeaveApprovalStepId),
    CONSTRAINT UQ_LeaveApprovalSteps UNIQUE (LeaveRequestId, ApprovalLevel),
    CONSTRAINT FK_LeaveApprovalSteps_Requests FOREIGN KEY (LeaveRequestId) REFERENCES dbo.LeaveRequests (LeaveRequestId),
    CONSTRAINT FK_LeaveApprovalSteps_Approver FOREIGN KEY (ApproverUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_LeaveApprovalSteps_Status CHECK (Status IN (N'Pending', N'Approved', N'Rejected', N'Skipped'))
);
GO

/* ============================================================================
   NOTIFICATIONS
   ============================================================================ */

CREATE TABLE dbo.NotificationTypes
(
    NotificationTypeId  BIGINT          IDENTITY(1,1)   NOT NULL,
    TypeCode            NVARCHAR(50)    NOT NULL,
    TypeName            NVARCHAR(100)   NOT NULL,
    Category            NVARCHAR(30)    NOT NULL,
    ModuleReference     NVARCHAR(50)    NULL,
    IsActive            BIT             NOT NULL        CONSTRAINT DF_NotificationTypes_IsActive DEFAULT (1),
    CONSTRAINT PK_NotificationTypes PRIMARY KEY CLUSTERED (NotificationTypeId),
    CONSTRAINT UQ_NotificationTypes_Code UNIQUE (TypeCode),
    CONSTRAINT CK_NotificationTypes_Category CHECK (Category IN (N'Attendance', N'Leave', N'Shift', N'System'))
);
GO

CREATE TABLE dbo.Notifications
(
    NotificationId      BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_Notifications_PublicId DEFAULT (NEWSEQUENTIALID()),
    RecipientUserId     BIGINT          NOT NULL,
    NotificationTypeId  BIGINT          NOT NULL,
    Title               NVARCHAR(200)   NOT NULL,
    Message             NVARCHAR(2000)  NOT NULL,
    Channel             NVARCHAR(20)    NOT NULL        CONSTRAINT DF_Notifications_Channel DEFAULT (N'InApp'),
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_Notifications_Status DEFAULT (N'Unread'),
    ModuleRoute         NVARCHAR(200)   NULL,
    RelatedEntityType   NVARCHAR(50)    NULL,
    RelatedEntityId     BIGINT          NULL,
    ReadAt              DATETIME2(3)    NULL,
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_Notifications_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_Notifications PRIMARY KEY CLUSTERED (NotificationId),
    CONSTRAINT UQ_Notifications_PublicId UNIQUE (PublicId),
    CONSTRAINT FK_Notifications_Users FOREIGN KEY (RecipientUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT FK_Notifications_Types FOREIGN KEY (NotificationTypeId) REFERENCES dbo.NotificationTypes (NotificationTypeId),
    CONSTRAINT CK_Notifications_Channel CHECK (Channel IN (N'InApp', N'Email', N'Teams')),
    CONSTRAINT CK_Notifications_Status CHECK (Status IN (N'Unread', N'Read', N'Archived'))
);
GO

CREATE TABLE dbo.UserNotificationPreferences
(
    UserNotificationPreferenceId BIGINT IDENTITY(1,1) NOT NULL,
    UserId              BIGINT          NOT NULL,
    PreferenceKey       NVARCHAR(100)   NOT NULL,
    InAppEnabled        BIT             NOT NULL        CONSTRAINT DF_UNP_InApp DEFAULT (1),
    EmailEnabled        BIT             NOT NULL        CONSTRAINT DF_UNP_Email DEFAULT (1),
    TeamsEnabled        BIT             NOT NULL        CONSTRAINT DF_UNP_Teams DEFAULT (0),
    Frequency           NVARCHAR(20)    NOT NULL        CONSTRAINT DF_UNP_Frequency DEFAULT (N'Immediate'),
    UpdatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_UNP_UpdatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_UserNotificationPreferences PRIMARY KEY CLUSTERED (UserNotificationPreferenceId),
    CONSTRAINT UQ_UserNotificationPreferences UNIQUE (UserId, PreferenceKey),
    CONSTRAINT FK_UserNotificationPreferences_Users FOREIGN KEY (UserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_UNP_Frequency CHECK (Frequency IN (N'Immediate', N'Hourly', N'Daily'))
);
GO

/* ============================================================================
   REPORTS
   ============================================================================ */

CREATE TABLE dbo.ReportDefinitions
(
    ReportDefinitionId  BIGINT          IDENTITY(1,1)   NOT NULL,
    ReportCode          NVARCHAR(50)    NOT NULL,
    ReportName          NVARCHAR(150)   NOT NULL,
    ReportCategory      NVARCHAR(50)    NOT NULL,
    Description         NVARCHAR(500)   NULL,
    DefaultFormat       NVARCHAR(10)    NOT NULL        CONSTRAINT DF_ReportDefinitions_Format DEFAULT (N'Excel'),
    IsActive            BIT             NOT NULL        CONSTRAINT DF_ReportDefinitions_IsActive DEFAULT (1),
    CONSTRAINT PK_ReportDefinitions PRIMARY KEY CLUSTERED (ReportDefinitionId),
    CONSTRAINT UQ_ReportDefinitions_Code UNIQUE (ReportCode),
    CONSTRAINT CK_ReportDefinitions_Format CHECK (DefaultFormat IN (N'Excel', N'PDF', N'CSV'))
);
GO

CREATE TABLE dbo.ReportExecutions
(
    ReportExecutionId   BIGINT          IDENTITY(1,1)   NOT NULL,
    PublicId            UNIQUEIDENTIFIER NOT NULL        CONSTRAINT DF_ReportExecutions_PublicId DEFAULT (NEWSEQUENTIALID()),
    ReportDefinitionId  BIGINT          NOT NULL,
    ExecutedByUserId    BIGINT          NOT NULL,
    ExportFormat        NVARCHAR(10)    NOT NULL,
    FileName            NVARCHAR(260)   NULL,
    ParametersJson      NVARCHAR(MAX)   NULL,
    DateFrom            DATE            NULL,
    DateTo              DATE            NULL,
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_ReportExecutions_Status DEFAULT (N'Completed'),
    ExecutedAt          DATETIME2(3)    NOT NULL        CONSTRAINT DF_ReportExecutions_ExecutedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_ReportExecutions PRIMARY KEY CLUSTERED (ReportExecutionId),
    CONSTRAINT UQ_ReportExecutions_PublicId UNIQUE (PublicId),
    CONSTRAINT FK_ReportExecutions_Definitions FOREIGN KEY (ReportDefinitionId) REFERENCES dbo.ReportDefinitions (ReportDefinitionId),
    CONSTRAINT FK_ReportExecutions_Users FOREIGN KEY (ExecutedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_ReportExecutions_Format CHECK (ExportFormat IN (N'Excel', N'PDF', N'CSV')),
    CONSTRAINT CK_ReportExecutions_Status CHECK (Status IN (N'Pending', N'Running', N'Completed', N'Failed'))
);
GO

/* ============================================================================
   SYSTEM CONFIGURATION
   ============================================================================ */

CREATE TABLE dbo.SystemSettings
(
    SystemSettingId     BIGINT          IDENTITY(1,1)   NOT NULL,
    SettingKey          NVARCHAR(100)   NOT NULL,
    SettingValue        NVARCHAR(MAX)   NOT NULL,
    SettingGroup        NVARCHAR(50)    NOT NULL,
    DataType            NVARCHAR(20)    NOT NULL        CONSTRAINT DF_SystemSettings_DataType DEFAULT (N'String'),
    Description         NVARCHAR(500)   NULL,
    IsEncrypted         BIT             NOT NULL        CONSTRAINT DF_SystemSettings_Encrypted DEFAULT (0),
    UpdatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_SystemSettings_UpdatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedByUserId     BIGINT          NULL,
    CONSTRAINT PK_SystemSettings PRIMARY KEY CLUSTERED (SystemSettingId),
    CONSTRAINT UQ_SystemSettings_Key UNIQUE (SettingKey),
    CONSTRAINT FK_SystemSettings_UpdatedBy FOREIGN KEY (UpdatedByUserId) REFERENCES dbo.Users (UserId)
);
GO

CREATE TABLE dbo.AttendancePolicies
(
    AttendancePolicyId  BIGINT          IDENTITY(1,1)   NOT NULL,
    PolicyVersion       INT             NOT NULL,
    ShiftStartTime      TIME(0)         NOT NULL,
    GracePeriodMinutes  INT             NOT NULL        CONSTRAINT DF_AttendancePolicies_Grace DEFAULT (15),
    LateThresholdMinutes INT            NOT NULL        CONSTRAINT DF_AttendancePolicies_Late DEFAULT (30),
    HalfDayThresholdHours DECIMAL(4,1) NOT NULL        CONSTRAINT DF_AttendancePolicies_HalfDay DEFAULT (4.0),
    OvertimeRules       NVARCHAR(1000)  NULL,
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_AttendancePolicies_Status DEFAULT (N'Draft'),
    PublishedAt         DATETIME2(3)    NULL,
    PublishedByUserId   BIGINT          NULL,
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_AttendancePolicies_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_AttendancePolicies PRIMARY KEY CLUSTERED (AttendancePolicyId),
    CONSTRAINT UQ_AttendancePolicies_Version UNIQUE (PolicyVersion),
    CONSTRAINT FK_AttendancePolicies_PublishedBy FOREIGN KEY (PublishedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_AttendancePolicies_Status CHECK (Status IN (N'Draft', N'Published', N'Archived'))
);
GO

CREATE TABLE dbo.LeavePolicies
(
    LeavePolicyId       BIGINT          IDENTITY(1,1)   NOT NULL,
    PolicyVersion       INT             NOT NULL,
    AnnualLeaveDays     DECIMAL(5,1)    NOT NULL,
    SickLeaveDays       DECIMAL(5,1)    NOT NULL,
    CarryForwardMaxDays DECIMAL(5,1)    NOT NULL        CONSTRAINT DF_LeavePolicies_CarryForward DEFAULT (5),
    CarryForwardRules   NVARCHAR(1000)  NULL,
    ApprovalLevels      INT             NOT NULL        CONSTRAINT DF_LeavePolicies_Levels DEFAULT (2),
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_LeavePolicies_Status DEFAULT (N'Draft'),
    PublishedAt         DATETIME2(3)    NULL,
    PublishedByUserId   BIGINT          NULL,
    CreatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_LeavePolicies_CreatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_LeavePolicies PRIMARY KEY CLUSTERED (LeavePolicyId),
    CONSTRAINT UQ_LeavePolicies_Version UNIQUE (PolicyVersion),
    CONSTRAINT FK_LeavePolicies_PublishedBy FOREIGN KEY (PublishedByUserId) REFERENCES dbo.Users (UserId),
    CONSTRAINT CK_LeavePolicies_Status CHECK (Status IN (N'Draft', N'Published', N'Archived'))
);
GO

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
GO

CREATE TABLE dbo.SecurityPolicies
(
    SecurityPolicyId    BIGINT          IDENTITY(1,1)   NOT NULL,
    PolicyVersion       INT             NOT NULL,
    PasswordExpiryDays  INT             NOT NULL        CONSTRAINT DF_SecurityPolicies_Expiry DEFAULT (90),
    MinPasswordLength   INT             NOT NULL        CONSTRAINT DF_SecurityPolicies_MinLen DEFAULT (12),
    MfaEnforcement      BIT             NOT NULL        CONSTRAINT DF_SecurityPolicies_MFA DEFAULT (0),
    SessionTimeoutMinutes INT           NOT NULL        CONSTRAINT DF_SecurityPolicies_Session DEFAULT (30),
    Status              NVARCHAR(20)    NOT NULL        CONSTRAINT DF_SecurityPolicies_Status DEFAULT (N'Published'),
    UpdatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_SecurityPolicies_UpdatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedByUserId     BIGINT          NULL,
    CONSTRAINT PK_SecurityPolicies PRIMARY KEY CLUSTERED (SecurityPolicyId),
    CONSTRAINT UQ_SecurityPolicies_Version UNIQUE (PolicyVersion),
    CONSTRAINT FK_SecurityPolicies_UpdatedBy FOREIGN KEY (UpdatedByUserId) REFERENCES dbo.Users (UserId)
);
GO

CREATE TABLE dbo.IntegrationConfigurations
(
    IntegrationConfigurationId BIGINT   IDENTITY(1,1)   NOT NULL,
    IntegrationCode     NVARCHAR(50)    NOT NULL,
    IntegrationName     NVARCHAR(100)   NOT NULL,
    IsConnected         BIT             NOT NULL        CONSTRAINT DF_IntegrationConfigs_Connected DEFAULT (0),
    ConfigurationJson   NVARCHAR(MAX)   NOT NULL,
    LastTestedAt        DATETIME2(3)    NULL,
    LastTestStatus      NVARCHAR(20)    NULL,
    UpdatedAt           DATETIME2(3)    NOT NULL        CONSTRAINT DF_IntegrationConfigs_UpdatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedByUserId     BIGINT          NULL,
    CONSTRAINT PK_IntegrationConfigurations PRIMARY KEY CLUSTERED (IntegrationConfigurationId),
    CONSTRAINT UQ_IntegrationConfigurations_Code UNIQUE (IntegrationCode),
    CONSTRAINT FK_IntegrationConfigurations_UpdatedBy FOREIGN KEY (UpdatedByUserId) REFERENCES dbo.Users (UserId)
);
GO

/* ============================================================================
   AUDIT LOGS
   ============================================================================ */

CREATE TABLE dbo.AuditLogs
(
    AuditLogId          BIGINT          IDENTITY(1,1)   NOT NULL,
    EventTime           DATETIME2(3)    NOT NULL        CONSTRAINT DF_AuditLogs_EventTime DEFAULT (SYSUTCDATETIME()),
    UserId              BIGINT          NULL,
    Action              NVARCHAR(50)    NOT NULL,
    EntityType          NVARCHAR(100)   NOT NULL,
    EntityId            BIGINT          NULL,
    EntityPublicId      UNIQUEIDENTIFIER NULL,
    OldValuesJson       NVARCHAR(MAX)   NULL,
    NewValuesJson       NVARCHAR(MAX)   NULL,
    IpAddress           NVARCHAR(45)    NULL,
    UserAgent           NVARCHAR(500)   NULL,
    CorrelationId       UNIQUEIDENTIFIER NULL,
    CONSTRAINT PK_AuditLogs PRIMARY KEY CLUSTERED (AuditLogId),
    CONSTRAINT FK_AuditLogs_Users FOREIGN KEY (UserId) REFERENCES dbo.Users (UserId)
);
GO

PRINT 'All tables created successfully.';
GO
