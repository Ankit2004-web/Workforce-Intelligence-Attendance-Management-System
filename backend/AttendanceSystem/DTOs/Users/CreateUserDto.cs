namespace AttendanceSystem.DTOs.Users;

public class CreateUserDto
{
    public string Username { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Password { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    /// <summary>Role code e.g. admin, manager, hr, employee</summary>
    public string RoleCode { get; set; } = string.Empty;
}
