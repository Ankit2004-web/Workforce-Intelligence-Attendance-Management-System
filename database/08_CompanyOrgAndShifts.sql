/*
================================================================================
  WFIMS - Script: 08_CompanyOrgAndShifts.sql
  Merge IT + Engineering into Technology; update shift timings; weekend policy
================================================================================
*/
USE WFIMS;
GO

SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

/* Technology department (IT + Engineering combined) */
IF NOT EXISTS (SELECT 1 FROM dbo.Departments WHERE DepartmentCode = N'TECH')
BEGIN
    INSERT INTO dbo.Departments (DepartmentCode, DepartmentName, Description)
    VALUES (N'TECH', N'Technology', N'Information technology and product engineering');
END
GO

DECLARE @TechDeptId BIGINT = (SELECT DepartmentId FROM dbo.Departments WHERE DepartmentCode = N'TECH');

UPDATE dbo.Employees
SET DepartmentId = @TechDeptId
WHERE DepartmentId IN (
    SELECT DepartmentId FROM dbo.Departments WHERE DepartmentCode IN (N'IT', N'ENG')
);
GO

UPDATE dbo.Teams
SET DepartmentId = (SELECT DepartmentId FROM dbo.Departments WHERE DepartmentCode = N'TECH')
WHERE TeamCode = N'ALPHA';
GO

UPDATE dbo.Departments
SET IsActive = 0,
    IsDeleted = 1,
    UpdatedAt = SYSUTCDATETIME()
WHERE DepartmentCode IN (N'IT', N'ENG');
GO

/* Shift templates: Technology 12:00–21:00, Graphics 15:00–22:00 */
IF NOT EXISTS (SELECT 1 FROM dbo.ShiftTemplates WHERE TemplateCode = N'GENERAL_TECH')
BEGIN
    INSERT INTO dbo.ShiftTemplates (TemplateCode, TemplateName, StartTime, EndTime, BreakMinutes, IsOvernight, ColorHex)
    VALUES (N'GENERAL_TECH', N'General Shift (Technology)', '12:00', '21:00', 60, 0, N'#1F6FEB');
END
ELSE
BEGIN
    UPDATE dbo.ShiftTemplates
    SET TemplateName = N'General Shift (Technology)',
        StartTime = '12:00',
        EndTime = '21:00',
        IsOvernight = 0,
        IsActive = 1
    WHERE TemplateCode = N'GENERAL_TECH';
END
GO

UPDATE dbo.ShiftTemplates
SET TemplateName = N'General Shift (Graphics)',
    StartTime = '15:00',
    EndTime = '22:00',
    IsOvernight = 0,
    IsActive = 1
WHERE TemplateCode = N'GENERAL_GFX';
GO

DECLARE @TechShiftId BIGINT = (SELECT ShiftTemplateId FROM dbo.ShiftTemplates WHERE TemplateCode = N'GENERAL_TECH');

UPDATE e
SET WorkingShiftTemplateId = @TechShiftId
FROM dbo.Employees e
JOIN dbo.ShiftTemplates st ON st.ShiftTemplateId = e.WorkingShiftTemplateId
WHERE st.TemplateCode IN (N'GENERAL_IT', N'GENERAL_ENG');
GO

UPDATE dbo.ShiftTemplates
SET IsActive = 0
WHERE TemplateCode IN (N'GENERAL_IT', N'GENERAL_ENG');
GO

PRINT 'Company org and shift policy migration completed.';
GO
