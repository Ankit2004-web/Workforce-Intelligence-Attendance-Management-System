namespace AttendanceSystem.DTOs.Settings;

public class BatchUpdateSettingsDto
{
    /// <summary>Logical group: attendance, security, notifications, sso, teams.</summary>
    public string Group { get; set; } = string.Empty;

    public IReadOnlyList<SettingItemDto> Settings { get; set; } = [];
}

public class SettingItemDto
{
    public string SettingKey { get; set; } = string.Empty;

    public string SettingValue { get; set; } = string.Empty;

    public string? DataType { get; set; }

    public string? Description { get; set; }
}
