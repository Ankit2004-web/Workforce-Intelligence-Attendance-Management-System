namespace AttendanceSystem.DTOs.Roles;

public class RolePermissionDto
{
    /// <summary>e.g. EMPLOYEES:VIEW</summary>
    public string PermissionKey { get; set; } = string.Empty;

    public string ModuleName { get; set; } = string.Empty;

    public string ActionName { get; set; } = string.Empty;

    public bool IsGranted { get; set; }
}
