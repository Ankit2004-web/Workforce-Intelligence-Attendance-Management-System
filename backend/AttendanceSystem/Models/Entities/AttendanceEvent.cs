using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class AttendanceEvent : BaseEntity
{
    public long AttendanceId { get; set; }

    public AttendanceEventType EventType { get; set; }

    public DateTime EventTime { get; set; }

    public AttendanceSource Source { get; set; }

    public string? IpAddress { get; set; }

    public string? GeoLocation { get; set; }

    public string? DeviceInfo { get; set; }

    public DateTime CreatedAt { get; set; }

    public Attendance Attendance { get; set; } = null!;
}
