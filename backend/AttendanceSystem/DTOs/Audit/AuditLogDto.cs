namespace AttendanceSystem.DTOs.Audit;

public class AuditLogDto
{
    public long Id { get; set; }

    public DateTime EventTime { get; set; }

    public string Action { get; set; } = string.Empty;

    public string EntityType { get; set; } = string.Empty;

    public string? UserEmail { get; set; }

    public string? UserName { get; set; }

    public string? IpAddress { get; set; }
}
