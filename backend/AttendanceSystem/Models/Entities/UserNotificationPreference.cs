namespace AttendanceSystem.Models.Entities;

public class UserNotificationPreference
{
    public long Id { get; set; }

    public long UserId { get; set; }

    public string PreferenceKey { get; set; } = string.Empty;

    public bool InAppEnabled { get; set; } = true;

    public bool EmailEnabled { get; set; }

    public bool TeamsEnabled { get; set; }

    public string Frequency { get; set; } = "Immediate";

    public DateTime UpdatedAt { get; set; }

    public long? UpdatedByUserId { get; set; }

    public User User { get; set; } = null!;
}
