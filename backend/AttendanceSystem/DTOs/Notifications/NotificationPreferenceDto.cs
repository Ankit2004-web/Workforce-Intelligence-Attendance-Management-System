namespace AttendanceSystem.DTOs.Notifications;

public class NotificationPreferenceDto
{
    public string PreferenceKey { get; set; } = string.Empty;

    public bool InAppEnabled { get; set; }

    public bool EmailEnabled { get; set; }

    public bool TeamsEnabled { get; set; }

    public string Frequency { get; set; } = "Immediate";
}

public class NotificationPreferencesDto
{
    public IReadOnlyList<NotificationPreferenceDto> Preferences { get; set; } = [];
}
