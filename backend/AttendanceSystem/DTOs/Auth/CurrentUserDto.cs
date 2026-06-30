namespace AttendanceSystem.DTOs.Auth;

/// <summary>
/// Authenticated user profile resolved from the current HTTP context.
/// Example: Raj Sharma, NWM-BLR-1001, raj.sharma@nmrk.com, Bengaluru.
/// </summary>
public class CurrentUserDto
{
    public Guid UserPublicId { get; set; }

    public string Email { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public string? EmployeeCode { get; set; }

    public Guid? EmployeePublicId { get; set; }

    public string? DepartmentName { get; set; }

    public string? LocationName { get; set; }

    public IReadOnlyList<string> Roles { get; set; } = [];

    public IReadOnlyList<string> Permissions { get; set; } = [];

    public string TimeZone { get; set; } = "Asia/Kolkata";

    public string? ProfilePictureUrl { get; set; }
}
