namespace AttendanceSystem.DTOs.Employees;

public class CreateEmployeeDto
{
    /// <summary>e.g. WIPRO-PUN-2201</summary>
    public string EmployeeCode { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    /// <summary>e.g. priya.sharma@nmrk.com</summary>
    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    /// <summary>e.g. Female, Male</summary>
    public string? Gender { get; set; }

    public Guid DepartmentPublicId { get; set; }

    public Guid? LocationPublicId { get; set; }

    public Guid? ManagerPublicId { get; set; }

    public DateOnly JoiningDate { get; set; }

    public string? JobTitle { get; set; }

    public string EmploymentType { get; set; } = "Full-Time";

    public Guid? WorkingShiftTemplatePublicId { get; set; }

    /// <summary>Portal role: employee, manager, hr, admin. Creates login when set.</summary>
    public string RoleCode { get; set; } = "employee";

    /// <summary>Initial sign-in password. Defaults to Employee@123 when omitted.</summary>
    public string? InitialPassword { get; set; }
}
