/*
  Consolidate legacy leave type aliases (ANNUAL, PERSONAL, etc.) into canonical balances.
  Fixes Apply Leave showing 0 for Annual/Earned when usage was recorded on alias types.
*/
SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;

DECLARE @CanonicalMap TABLE (
    CanonicalCode NVARCHAR(50) NOT NULL,
    AliasCode NVARCHAR(50) NOT NULL
);

INSERT INTO @CanonicalMap (CanonicalCode, AliasCode) VALUES
(N'CASUAL', N'CASUAL'), (N'CASUAL', N'PERSONAL'), (N'CASUAL', N'CL'),
(N'EARNED', N'EARNED'), (N'EARNED', N'ANNUAL'), (N'EARNED', N'EL'),
(N'SICK', N'SICK'), (N'SICK', N'SL'),
(N'FLOATER', N'FLOATER'), (N'FLOATER', N'FH'), (N'FLOATER', N'FLOATER_HOLIDAY'),
(N'BEREAVEMENT', N'BEREAVEMENT'), (N'BEREAVEMENT', N'BL'),
(N'PATERNITY', N'PATERNITY'), (N'PATERNITY', N'PL');

/* Point leave requests at canonical leave types */
UPDATE lr
SET LeaveTypeId = canonicalLt.LeaveTypeId
FROM dbo.LeaveRequests lr
JOIN dbo.LeaveTypes aliasLt ON lr.LeaveTypeId = aliasLt.LeaveTypeId
JOIN @CanonicalMap map ON map.AliasCode = aliasLt.LeaveTypeCode
JOIN dbo.LeaveTypes canonicalLt ON canonicalLt.LeaveTypeCode = map.CanonicalCode
WHERE aliasLt.LeaveTypeCode <> map.CanonicalCode;

/* Recalculate canonical balances from leave requests */
;WITH Usage AS (
    SELECT
        lr.EmployeeId,
        YEAR(lr.StartDate) AS BalanceYear,
        map.CanonicalCode,
        SUM(CASE WHEN lr.Status = N'Approved' THEN lr.TotalDays ELSE 0 END) AS UsedDays,
        SUM(CASE WHEN lr.Status = N'Pending' THEN lr.TotalDays ELSE 0 END) AS PendingDays
    FROM dbo.LeaveRequests lr
    JOIN dbo.LeaveTypes lt ON lr.LeaveTypeId = lt.LeaveTypeId
    JOIN @CanonicalMap map ON map.AliasCode = lt.LeaveTypeCode
    GROUP BY lr.EmployeeId, YEAR(lr.StartDate), map.CanonicalCode
)
UPDATE b
SET
    UsedDays = ISNULL(u.UsedDays, 0),
    PendingDays = ISNULL(u.PendingDays, 0),
    UpdatedAt = SYSUTCDATETIME()
FROM dbo.LeaveBalances b
JOIN dbo.LeaveTypes lt ON b.LeaveTypeId = lt.LeaveTypeId
LEFT JOIN Usage u
    ON u.EmployeeId = b.EmployeeId
   AND u.BalanceYear = b.BalanceYear
   AND u.CanonicalCode = lt.LeaveTypeCode
WHERE lt.LeaveTypeCode IN (N'CASUAL', N'EARNED', N'SICK', N'FLOATER', N'BEREAVEMENT', N'PATERNITY');

/* Remove duplicate alias balance rows */
DELETE b
FROM dbo.LeaveBalances b
JOIN dbo.LeaveTypes lt ON b.LeaveTypeId = lt.LeaveTypeId
WHERE lt.LeaveTypeCode IN (N'ANNUAL', N'PERSONAL', N'EL', N'CL', N'SL', N'FH', N'FLOATER_HOLIDAY', N'BL', N'PL');

/* Hide legacy alias leave types from dropdowns */
UPDATE dbo.LeaveTypes
SET IsActive = 0
WHERE LeaveTypeCode IN (N'ANNUAL', N'PERSONAL', N'EL', N'CL', N'SL', N'FH', N'FLOATER_HOLIDAY', N'BL', N'PL');

PRINT 'Leave type alias consolidation completed.';
GO
