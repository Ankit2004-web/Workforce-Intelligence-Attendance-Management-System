/** Restrict employment types to Intern, Full-Time, and Contractor. */
SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;

IF EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE name = N'CK_Employees_EmploymentType'
      AND parent_object_id = OBJECT_ID(N'dbo.Employees')
)
BEGIN
    ALTER TABLE dbo.Employees DROP CONSTRAINT CK_Employees_EmploymentType;
END

UPDATE dbo.Employees
SET EmploymentType = N'Contractor'
WHERE EmploymentType IN (N'Part-Time', N'Contract', N'Consultant');

ALTER TABLE dbo.Employees
ADD CONSTRAINT CK_Employees_EmploymentType
    CHECK (EmploymentType IN (N'Intern', N'Full-Time', N'Contractor'));

PRINT 'Employment types updated to Intern, Full-Time, and Contractor.';
GO
