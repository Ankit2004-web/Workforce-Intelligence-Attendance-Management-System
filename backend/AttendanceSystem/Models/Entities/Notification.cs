using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class Notification : PublicCreatedEntity
{
    public long RecipientUserId { get; set; }

    public long NotificationTypeId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Message { get; set; } = string.Empty;

    public NotificationChannel Channel { get; set; } = NotificationChannel.InApp;

    public NotificationDeliveryStatus Status { get; set; } = NotificationDeliveryStatus.Unread;

    public string? ModuleRoute { get; set; }

    public string? RelatedEntityType { get; set; }

    public long? RelatedEntityId { get; set; }

    public DateTime? ReadAt { get; set; }

    public User RecipientUser { get; set; } = null!;

    public NotificationType NotificationType { get; set; } = null!;

    public bool IsUnread => Status == NotificationDeliveryStatus.Unread;

    public void MarkAsRead(DateTime readAt)
    {
        Status = NotificationDeliveryStatus.Read;
        ReadAt = readAt;
    }

    public void Archive()
    {
        Status = NotificationDeliveryStatus.Archived;
    }
}
