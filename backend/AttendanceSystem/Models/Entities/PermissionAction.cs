using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class PermissionAction : BaseEntity
{
    public string ActionCode { get; set; } = string.Empty;

    public string ActionName { get; set; } = string.Empty;

    public ICollection<Permission> Permissions { get; set; } = [];
}
