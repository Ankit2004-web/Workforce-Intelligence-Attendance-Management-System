/*
  Employee gender + maternity leave for female employees.
  Run against existing WFIMS databases after schema deploy.
*/
USE WFIMS;
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

IF COL_LENGTH('dbo.Employees', 'Gender') IS NULL
BEGIN
    ALTER TABLE dbo.Employees ADD Gender NVARCHAR(20) NULL;
END
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

UPDATE dbo.Employees
SET Gender = N'Female', UpdatedAt = SYSUTCDATETIME()
WHERE Email IN (
    N'neha.gupta@nmrk.com',
    N'sneha.reddy@nmrk.com',
    N'kavita.nair@nmrk.com',
    N'meera.patel@nmrk.com',
    N'priya.sharma@nmrk.com',
    N'hr@nmrk.com'
);
GO

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

UPDATE dbo.Employees
SET Gender = N'Male', UpdatedAt = SYSUTCDATETIME()
WHERE Gender IS NULL;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.LeaveTypes WHERE LeaveTypeCode = N'MATERNITY')
BEGIN
    INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval)
    VALUES (N'MATERNITY', N'Maternity Leave', 1, 5, 1);
END
GO

DECLARE @Year INT = YEAR(SYSUTCDATETIME());

INSERT INTO dbo.LeaveBalances (EmployeeId, LeaveTypeId, BalanceYear, EntitledDays, UsedDays, PendingDays, CarriedForwardDays)
SELECT e.EmployeeId, mat.LeaveTypeId, @Year,
       ISNULL(pat.EntitledDays, 5),
       ISNULL(pat.UsedDays, 0),
       ISNULL(pat.PendingDays, 0),
       ISNULL(pat.CarriedForwardDays, 0)
FROM dbo.Employees e
JOIN dbo.LeaveTypes mat ON mat.LeaveTypeCode = N'MATERNITY'
OUTER APPLY (
    SELECT TOP 1 lb.EntitledDays, lb.UsedDays, lb.PendingDays, lb.CarriedForwardDays
    FROM dbo.LeaveBalances lb
    JOIN dbo.LeaveTypes pat ON pat.LeaveTypeId = lb.LeaveTypeId AND pat.LeaveTypeCode = N'PATERNITY'
    WHERE lb.EmployeeId = e.EmployeeId AND lb.BalanceYear = @Year
) pat
WHERE e.Gender = N'Female'
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.LeaveBalances lb2
      WHERE lb2.EmployeeId = e.EmployeeId
        AND lb2.LeaveTypeId = mat.LeaveTypeId
        AND lb2.BalanceYear = @Year
  );
GO

PRINT 'Employee gender and maternity leave migration completed.';
GO
