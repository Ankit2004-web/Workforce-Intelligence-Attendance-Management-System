namespace AttendanceSystem.DTOs.Employees;

/// <summary>
/// Employee read model. Example: Rajesh Kumar, INFY-BLR-1042, IT Delivery Bengaluru.
/// </summary>
public class EmployeeDto
{
    public Guid PublicId { get; set; }

    /// <summary>e.g. INFY-BLR-1042, TCS-HYD-0891</summary>
    public string EmployeeCode { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    /// <summary>e.g. arun.mehta@nmrk.com</summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>e.g. +91-9876543210</summary>
    public string? Phone { get; set; }

    /// <summary>e.g. Female, Male</summary>
    public string? Gender { get; set; }

    public Guid DepartmentPublicId { get; set; }

    /// <summary>e.g. IT Delivery</summary>
    public string DepartmentName { get; set; } = string.Empty;

    /// <summary>e.g. Bengaluru DC</summary>
    public string? LocationName { get; set; }

    public Guid? LocationPublicId { get; set; }

    /// <summary>Reporting manager e.g. Priya Sharma</summary>
    public string? ManagerName { get; set; }

    /// <summary>e.g. Senior Software Engineer</summary>
    public string? JobTitle { get; set; }

    public DateOnly JoiningDate { get; set; }

    public string EmploymentStatus { get; set; } = string.Empty;

    public string EmploymentType { get; set; } = string.Empty;

    public Guid? WorkingShiftTemplatePublicId { get; set; }

    /// <summary>e.g. General Shift (09:00 AM - 06:00 PM)</summary>
    public string? WorkingShiftDisplay { get; set; }

    /// <summary>Data URL or hosted image URL from the linked user account.</summary>
    public string? ProfilePictureUrl { get; set; }

    /// <summary>Portal role from linked user account (employee, manager, hr, admin).</summary>
    public string? PortalRoleCode { get; set; }

    /// <summary>Sign-in username when a portal account exists.</summary>
    public string? Username { get; set; }
}
