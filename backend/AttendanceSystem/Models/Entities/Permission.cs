using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class Permission : BaseEntity
{
    public long ModuleId { get; set; }

    public long PermissionActionId { get; set; }

    public Module Module { get; set; } = null!;

    public PermissionAction PermissionAction { get; set; } = null!;

    public ICollection<RolePermission> RolePermissions { get; set; } = [];

    public string PermissionKey => $"{Module?.ModuleCode}:{PermissionAction?.ActionCode}";
}
