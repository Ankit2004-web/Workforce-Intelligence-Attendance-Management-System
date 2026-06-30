namespace AttendanceSystem.Models.Entities;

public class SystemSetting
{
    public long Id { get; set; }

    public string SettingKey { get; set; } = string.Empty;

    public string SettingValue { get; set; } = string.Empty;

    public string SettingGroup { get; set; } = string.Empty;

    public string DataType { get; set; } = "String";

    public string? Description { get; set; }

    public bool IsEncrypted { get; set; }

    public DateTime UpdatedAt { get; set; }

    public long? UpdatedByUserId { get; set; }
}
