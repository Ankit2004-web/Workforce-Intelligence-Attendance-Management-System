namespace AttendanceSystem.DTOs.Settings;

/// <summary>
/// System configuration group. Example: App.DefaultTimeZone = Asia/Kolkata.
/// </summary>
public class SettingsDto
{
    /// <summary>e.g. App.DefaultTimeZone</summary>
    public string SettingKey { get; set; } = string.Empty;

    /// <summary>e.g. Asia/Kolkata</summary>
    public string SettingValue { get; set; } = string.Empty;

    /// <summary>e.g. General, Attendance, Leave, Security</summary>
    public string SettingGroup { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DateTime UpdatedAt { get; set; }
}
