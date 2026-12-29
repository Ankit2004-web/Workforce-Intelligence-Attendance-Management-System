namespace AttendanceSystem.DTOs.Users;

/// <summary>
/// Application user read model. Example: Ankit Biswas, Ankit.Biswas@nmrk.com, HR Manager.
/// </summary>
public class UserDto
{
    public Guid PublicId { get; set; }

    public string Username { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    /// <summary>e.g. Active, Inactive, Locked</summary>
    public string Status { get; set; } = string.Empty;

    public IReadOnlyList<string> Roles { get; set; } = [];

    /// <summary>Portal role code, e.g. employee, manager, hr, admin.</summary>
    public string? PrimaryRoleCode { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? LastLoginAt { get; set; }
}
