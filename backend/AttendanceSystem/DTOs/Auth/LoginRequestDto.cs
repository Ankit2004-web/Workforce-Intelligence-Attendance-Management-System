namespace AttendanceSystem.DTOs.Auth;

/// <summary>
/// Login credentials for email or username-based portal sign-in.
/// </summary>
public class LoginRequestDto
{
    public string? Email { get; set; }

    public string? Username { get; set; }

    public string Password { get; set; } = string.Empty;

    /// <summary>
    /// Optional portal role gate: admin, hr, manager, employee.
    /// </summary>
    public string? RequiredRoleCode { get; set; }
}
