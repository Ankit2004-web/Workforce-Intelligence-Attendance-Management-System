namespace AttendanceSystem.DTOs.Users;

public class UpdateUserDto
{
    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public string? RoleCode { get; set; }
}
