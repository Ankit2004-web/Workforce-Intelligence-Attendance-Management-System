/*
================================================================================
  WFIMS - Script: 03_Indexes.sql
  Non-clustered indexes for query performance (idempotent — safe to re-run)
================================================================================
*/
USE WFIMS;
GO

SET NOCOUNT ON;

/* Users & RBAC */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Users' AND i.name = N'IX_Users_Status'
)
    CREATE NONCLUSTERED INDEX IX_Users_Status ON dbo.Users (Status) WHERE IsDeleted = 0;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Users' AND i.name = N'IX_Users_LastLogin'
)
    CREATE NONCLUSTERED INDEX IX_Users_LastLogin ON dbo.Users (LastLoginAt DESC) WHERE IsDeleted = 0;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'UserRoles' AND i.name = N'IX_UserRoles_UserId_Active'
)
    CREATE NONCLUSTERED INDEX IX_UserRoles_UserId_Active ON dbo.UserRoles (UserId, IsActive) INCLUDE (RoleId, EffectiveFrom, EffectiveTo);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'UserRoles' AND i.name = N'IX_UserRoles_RoleId'
)
    CREATE NONCLUSTERED INDEX IX_UserRoles_RoleId ON dbo.UserRoles (RoleId) INCLUDE (UserId);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'RolePermissions' AND i.name = N'IX_RolePermissions_RoleId'
)
    CREATE NONCLUSTERED INDEX IX_RolePermissions_RoleId ON dbo.RolePermissions (RoleId) INCLUDE (PermissionId, IsGranted);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'UserLoginActivities' AND i.name = N'IX_UserLoginActivities_UserId_LoginAt'
)
    CREATE NONCLUSTERED INDEX IX_UserLoginActivities_UserId_LoginAt ON dbo.UserLoginActivities (UserId, LoginAt DESC);

/* Employees */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Employees' AND i.name = N'IX_Employees_DepartmentId'
)
    CREATE NONCLUSTERED INDEX IX_Employees_DepartmentId ON dbo.Employees (DepartmentId) WHERE IsDeleted = 0;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Employees' AND i.name = N'IX_Employees_ManagerId'
)
    CREATE NONCLUSTERED INDEX IX_Employees_ManagerId ON dbo.Employees (ManagerId) WHERE IsDeleted = 0;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Employees' AND i.name = N'IX_Employees_LocationId'
)
    CREATE NONCLUSTERED INDEX IX_Employees_LocationId ON dbo.Employees (LocationId) WHERE IsDeleted = 0;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Employees' AND i.name = N'IX_Employees_EmploymentStatus'
)
    CREATE NONCLUSTERED INDEX IX_Employees_EmploymentStatus ON dbo.Employees (EmploymentStatus) WHERE IsDeleted = 0;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'EmployeeTeams' AND i.name = N'IX_EmployeeTeams_TeamId'
)
    CREATE NONCLUSTERED INDEX IX_EmployeeTeams_TeamId ON dbo.EmployeeTeams (TeamId) INCLUDE (EmployeeId);

/* Attendance */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AttendanceRecords' AND i.name = N'IX_AttendanceRecords_EmployeeId_Date'
)
    CREATE NONCLUSTERED INDEX IX_AttendanceRecords_EmployeeId_Date ON dbo.AttendanceRecords (EmployeeId, AttendanceDate DESC);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AttendanceRecords' AND i.name = N'IX_AttendanceRecords_Date_Status'
)
    CREATE NONCLUSTERED INDEX IX_AttendanceRecords_Date_Status ON dbo.AttendanceRecords (AttendanceDate, Status) INCLUDE (EmployeeId, WorkMinutes);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AttendanceEvents' AND i.name = N'IX_AttendanceEvents_RecordId'
)
    CREATE NONCLUSTERED INDEX IX_AttendanceEvents_RecordId ON dbo.AttendanceEvents (AttendanceRecordId, EventTime);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AttendanceCorrections' AND i.name = N'IX_AttendanceCorrections_Status'
)
    CREATE NONCLUSTERED INDEX IX_AttendanceCorrections_Status ON dbo.AttendanceCorrections (Status) INCLUDE (AttendanceRecordId, SubmittedAt);

/* Leave */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'LeaveRequests' AND i.name = N'IX_LeaveRequests_EmployeeId'
)
    CREATE NONCLUSTERED INDEX IX_LeaveRequests_EmployeeId ON dbo.LeaveRequests (EmployeeId, StartDate DESC);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'LeaveRequests' AND i.name = N'IX_LeaveRequests_Status'
)
    CREATE NONCLUSTERED INDEX IX_LeaveRequests_Status ON dbo.LeaveRequests (Status) INCLUDE (EmployeeId, LeaveTypeId, SubmittedAt);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'LeaveRequests' AND i.name = N'IX_LeaveRequests_DateRange'
)
    CREATE NONCLUSTERED INDEX IX_LeaveRequests_DateRange ON dbo.LeaveRequests (StartDate, EndDate) WHERE Status IN (N'Pending', N'Approved');

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'LeaveBalances' AND i.name = N'IX_LeaveBalances_EmployeeId_Year'
)
    CREATE NONCLUSTERED INDEX IX_LeaveBalances_EmployeeId_Year ON dbo.LeaveBalances (EmployeeId, BalanceYear) INCLUDE (LeaveTypeId, EntitledDays, UsedDays);

/* Shifts */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'ShiftAssignments' AND i.name = N'IX_ShiftAssignments_EmployeeId_Dates'
)
    CREATE NONCLUSTERED INDEX IX_ShiftAssignments_EmployeeId_Dates ON dbo.ShiftAssignments (EmployeeId, EffectiveFrom, EffectiveTo) WHERE IsActive = 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'ShiftAssignments' AND i.name = N'IX_ShiftAssignments_TemplateId'
)
    CREATE NONCLUSTERED INDEX IX_ShiftAssignments_TemplateId ON dbo.ShiftAssignments (ShiftTemplateId) WHERE IsActive = 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'ShiftHolidays' AND i.name = N'IX_ShiftHolidays_Date'
)
    CREATE NONCLUSTERED INDEX IX_ShiftHolidays_Date ON dbo.ShiftHolidays (HolidayDate);

/* Notifications */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Notifications' AND i.name = N'IX_Notifications_Recipient_Status'
)
    CREATE NONCLUSTERED INDEX IX_Notifications_Recipient_Status ON dbo.Notifications (RecipientUserId, Status, CreatedAt DESC);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'Notifications' AND i.name = N'IX_Notifications_Channel'
)
    CREATE NONCLUSTERED INDEX IX_Notifications_Channel ON dbo.Notifications (Channel, CreatedAt DESC);

/* Reports */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'ReportExecutions' AND i.name = N'IX_ReportExecutions_UserId'
)
    CREATE NONCLUSTERED INDEX IX_ReportExecutions_UserId ON dbo.ReportExecutions (ExecutedByUserId, ExecutedAt DESC);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'ReportExecutions' AND i.name = N'IX_ReportExecutions_DefinitionId'
)
    CREATE NONCLUSTERED INDEX IX_ReportExecutions_DefinitionId ON dbo.ReportExecutions (ReportDefinitionId, ExecutedAt DESC);

/* Audit */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AuditLogs' AND i.name = N'IX_AuditLogs_EventTime'
)
    CREATE NONCLUSTERED INDEX IX_AuditLogs_EventTime ON dbo.AuditLogs (EventTime DESC);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AuditLogs' AND i.name = N'IX_AuditLogs_UserId'
)
    CREATE NONCLUSTERED INDEX IX_AuditLogs_UserId ON dbo.AuditLogs (UserId, EventTime DESC);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'AuditLogs' AND i.name = N'IX_AuditLogs_Entity'
)
    CREATE NONCLUSTERED INDEX IX_AuditLogs_Entity ON dbo.AuditLogs (EntityType, EntityId, EventTime DESC);

/* System Settings */
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes i
    INNER JOIN sys.objects o ON i.object_id = o.object_id
    INNER JOIN sys.schemas s ON o.schema_id = s.schema_id
    WHERE s.name = N'wf' AND o.name = N'SystemSettings' AND i.name = N'IX_SystemSettings_Group'
)
    CREATE NONCLUSTERED INDEX IX_SystemSettings_Group ON dbo.SystemSettings (SettingGroup);

PRINT 'All indexes verified/created successfully.';
GO
