namespace AttendanceSystem.DTOs.Employees;

public class ImportEmployeesRequestDto
{
    public List<ImportEmployeeRowDto> Rows { get; set; } = [];
}

public class ImportEmployeeRowDto
{
    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string EmployeeCode { get; set; } = string.Empty;

    /// <summary>employee, manager, hr, or admin. Defaults to employee.</summary>
    public string RoleCode { get; set; } = "employee";

    public string? ManagerEmployeeCode { get; set; }

    public string DepartmentCode { get; set; } = "TECH";

    public string? JobTitle { get; set; }

    public string? Phone { get; set; }

    public string? InitialPassword { get; set; }
}

public class ImportEmployeesResultDto
{
    public int Created { get; set; }

    public int Updated { get; set; }

    public int Failed { get; set; }

    public List<string> Errors { get; set; } = [];
}
