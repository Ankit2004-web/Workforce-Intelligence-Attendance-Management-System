namespace AttendanceSystem.DTOs.Employees;

public class UpdateEmployeeDto
{
    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    /// <summary>e.g. Female, Male</summary>
    public string? Gender { get; set; }

    public Guid DepartmentPublicId { get; set; }

    public Guid? LocationPublicId { get; set; }

    public Guid? ManagerPublicId { get; set; }

    public string? JobTitle { get; set; }

    public string EmploymentStatus { get; set; } = string.Empty;

    public string EmploymentType { get; set; } = "Full-Time";

    public Guid? WorkingShiftTemplatePublicId { get; set; }
}
