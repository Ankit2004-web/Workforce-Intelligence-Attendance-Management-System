namespace AttendanceSystem.DTOs.Notifications;

public class UpdateNotificationPreferencesDto
{
    public IReadOnlyList<NotificationPreferenceDto> Preferences { get; set; } = [];
}
