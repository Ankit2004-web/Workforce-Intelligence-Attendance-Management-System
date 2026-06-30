namespace AttendanceSystem.DTOs.Settings;

public class UpdateSettingsDto
{
    /// <summary>e.g. App.DefaultTimeZone</summary>
    public string SettingKey { get; set; } = string.Empty;

    /// <summary>e.g. Asia/Kolkata</summary>
    public string SettingValue { get; set; } = string.Empty;
}
