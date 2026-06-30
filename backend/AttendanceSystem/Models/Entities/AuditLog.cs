using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class AuditLog : BaseEntity
{
    public DateTime EventTime { get; set; }

    public long? UserId { get; set; }

    public string Action { get; set; } = string.Empty;

    public string EntityType { get; set; } = string.Empty;

    public long? EntityId { get; set; }

    public Guid? EntityPublicId { get; set; }

    public string? OldValuesJson { get; set; }

    public string? NewValuesJson { get; set; }

    public string? IpAddress { get; set; }

    public string? UserAgent { get; set; }

    public Guid? CorrelationId { get; set; }

    public User? User { get; set; }
}
