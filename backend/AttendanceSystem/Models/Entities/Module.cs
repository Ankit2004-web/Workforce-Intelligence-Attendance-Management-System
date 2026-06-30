using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class Module : BaseEntity
{
    public string ModuleCode { get; set; } = string.Empty;

    public string ModuleName { get; set; } = string.Empty;

    public int DisplayOrder { get; set; }

    public bool IsActive { get; set; } = true;

    public ICollection<Permission> Permissions { get; set; } = [];
}
