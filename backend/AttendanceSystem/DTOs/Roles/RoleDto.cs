namespace AttendanceSystem.DTOs.Roles;

public class RoleDto
{
    public Guid PublicId { get; set; }

    /// <summary>e.g. MANAGER, HR_MANAGER</summary>
    public string RoleCode { get; set; } = string.Empty;

    /// <summary>e.g. Manager, HR Manager</summary>
    public string RoleName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsSystemRole { get; set; }

    public bool IsActive { get; set; }

    public int AssignedUserCount { get; set; }
}
