namespace AttendanceSystem.DTOs.Notifications;

public class NotificationDto
{
    public Guid PublicId { get; set; }

    public string Title { get; set; } = string.Empty;

    /// <summary>e.g. Your leave request for 10-Jun-2026 has been approved by Priya Sharma.</summary>
    public string Message { get; set; } = string.Empty;

    /// <summary>e.g. Leave, Attendance, System</summary>
    public string Category { get; set; } = string.Empty;

    /// <summary>e.g. Unread, Read</summary>
    public string Status { get; set; } = string.Empty;

    /// <summary>e.g. InApp, Email, Teams</summary>
    public string Channel { get; set; } = "InApp";

    public DateTime CreatedAt { get; set; }

    public string? ModuleRoute { get; set; }

    /// <summary>Action items (e.g. pending approvals) are read-only in the notification center.</summary>
    public bool IsActionItem { get; set; }
}
