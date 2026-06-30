using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class NotificationType : BaseEntity
{
    public string TypeCode { get; set; } = string.Empty;

    public string TypeName { get; set; } = string.Empty;

    public NotificationCategory Category { get; set; }

    public string? ModuleReference { get; set; }

    public bool IsActive { get; set; } = true;

    public ICollection<Notification> Notifications { get; set; } = [];
}
