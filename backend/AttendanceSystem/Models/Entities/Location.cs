using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class Location : PublicEntity, ISoftDeletable
{
    public string LocationCode { get; set; } = string.Empty;

    public string LocationName { get; set; } = string.Empty;

    public string TimeZoneId { get; set; } = "UTC";

    public bool IsActive { get; set; } = true;

    public bool IsDeleted { get; set; }

    public ICollection<Employee> Employees { get; set; } = [];
}
