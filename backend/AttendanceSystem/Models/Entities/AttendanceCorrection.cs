using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class AttendanceCorrection : PublicEntity
{
    public long AttendanceRecordId { get; set; }

    public long RequestedByUserId { get; set; }

    public string RequestedChange { get; set; } = string.Empty;

    public string? Reason { get; set; }

    public AttendanceCorrectionStatus Status { get; set; } = AttendanceCorrectionStatus.Pending;

    public DateTime SubmittedAt { get; set; }

    public long? ReviewedByUserId { get; set; }

    public DateTime? ReviewedAt { get; set; }

    public string? ReviewComments { get; set; }

    public Attendance AttendanceRecord { get; set; } = null!;

    public User RequestedByUser { get; set; } = null!;

    public User? ReviewedByUser { get; set; }
}
