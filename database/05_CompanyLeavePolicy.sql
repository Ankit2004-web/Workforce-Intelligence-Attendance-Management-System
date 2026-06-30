/** Company leave policy: Casual 0.75/mo, Earned 1.25/mo, Sick 0.75/mo,
    Floater 2/yr (max 1 per 6 months), Bereavement 5, Paternity 5 */
SET NOCOUNT ON;

IF NOT EXISTS (SELECT 1 FROM dbo.LeaveTypes WHERE LeaveTypeCode = N'CASUAL')
    INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval)
    VALUES (N'CASUAL', N'Casual Leave', 1, 9, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.LeaveTypes WHERE LeaveTypeCode = N'EARNED')
    INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval)
    VALUES (N'EARNED', N'Earned Leave', 1, 15, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.LeaveTypes WHERE LeaveTypeCode = N'FLOATER')
    INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval)
    VALUES (N'FLOATER', N'Floater Holiday', 1, 2, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.LeaveTypes WHERE LeaveTypeCode = N'BEREAVEMENT')
    INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval)
    VALUES (N'BEREAVEMENT', N'Bereavement Leave', 1, 5, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.LeaveTypes WHERE LeaveTypeCode = N'PATERNITY')
    INSERT INTO dbo.LeaveTypes (LeaveTypeCode, LeaveTypeName, IsPaid, MaxDaysPerYear, RequiresApproval)
    VALUES (N'PATERNITY', N'Paternity Leave', 1, 5, 1);

UPDATE dbo.LeaveTypes SET LeaveTypeName = N'Sick Leave', MaxDaysPerYear = 9 WHERE LeaveTypeCode = N'SICK';

INSERT INTO dbo.LeaveBalances (EmployeeId, LeaveTypeId, BalanceYear, EntitledDays, UsedDays, PendingDays, CarriedForwardDays)
SELECT e.EmployeeId, lt.LeaveTypeId, 2026,
    CASE lt.LeaveTypeCode
        WHEN N'CASUAL' THEN 9
        WHEN N'EARNED' THEN 15
        WHEN N'SICK' THEN 9
        WHEN N'FLOATER' THEN 2
        WHEN N'BEREAVEMENT' THEN 5
        WHEN N'PATERNITY' THEN 5
        ELSE 0
    END,
    0, 0, 0
FROM dbo.Employees e
CROSS JOIN dbo.LeaveTypes lt
WHERE lt.LeaveTypeCode IN (N'CASUAL', N'EARNED', N'FLOATER', N'BEREAVEMENT', N'PATERNITY')
  AND NOT EXISTS (
      SELECT 1 FROM dbo.LeaveBalances b
      WHERE b.EmployeeId = e.EmployeeId AND b.LeaveTypeId = lt.LeaveTypeId AND b.BalanceYear = 2026
  );

UPDATE dbo.LeavePolicies
SET AnnualLeaveDays = 15, SickLeaveDays = 9,
    CarryForwardRules = N'Casual 0.75/mo (max 9/yr), Earned 1.25/mo (max 15/yr), Sick 0.75/mo (max 9/yr). Floater 2/yr (max 1 per 6 months). Bereavement & Paternity: 5 days each.'
WHERE Status = N'Published';

DELETE FROM dbo.LeavePolicyRules
WHERE LeavePolicyId = (SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published');

INSERT INTO dbo.LeavePolicyRules (LeavePolicyId, LeaveTypeCode, LeaveTypeName, MaxDaysPerYear, DisplayOrder) VALUES
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'CASUAL',     N'Casual Leave',       9,  1),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'EARNED',     N'Earned Leave',      15,  2),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'SICK',       N'Sick Leave',         9,  3),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'FLOATER',    N'Floater Holiday',    2,  4),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'BEREAVEMENT',N'Bereavement Leave',  5,  5),
((SELECT TOP 1 LeavePolicyId FROM dbo.LeavePolicies WHERE Status = N'Published'), N'PATERNITY',  N'Paternity Leave',    5,  6);

PRINT 'Company leave policy applied.';
GO
