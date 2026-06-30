namespace AttendanceSystem.Models.Entities;

public class RolePermission
{
    public long Id { get; set; }

    public long RoleId { get; set; }

    public long PermissionId { get; set; }

    public bool IsGranted { get; set; } = true;

    public DateTime CreatedAt { get; set; }

    public Role Role { get; set; } = null!;

    public Permission Permission { get; set; } = null!;
}
