using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class Department : SoftDeletablePublicEntity
{
    public string DepartmentCode { get; set; } = string.Empty;

    public string DepartmentName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;

    public long? CreatedByUserId { get; set; }

    public long? UpdatedByUserId { get; set; }

    public ICollection<Employee> Employees { get; set; } = [];
}
