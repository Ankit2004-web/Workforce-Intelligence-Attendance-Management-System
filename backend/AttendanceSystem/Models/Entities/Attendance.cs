using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

/// <summary>
/// Daily attendance record for an employee. Maps to wf.AttendanceRecords.
/// </summary>
public class Attendance : PublicEntity
{
    public long EmployeeId { get; set; }

    public DateOnly AttendanceDate { get; set; }

    public long? ShiftId { get; set; }

    public DateTime? CheckInTime { get; set; }

    public DateTime? CheckOutTime { get; set; }

    public int WorkMinutes { get; set; }

    public int BreakMinutes { get; set; }

    public AttendanceStatus Status { get; set; } = AttendanceStatus.Absent;

    public AttendanceSource? Source { get; set; }

    public int LateMinutes { get; set; }

    public string? Notes { get; set; }

    public Employee Employee { get; set; } = null!;

    public Shift? Shift { get; set; }

    public ICollection<AttendanceEvent> Events { get; set; } = [];

    public ICollection<AttendanceCorrection> Corrections { get; set; } = [];

    public TimeSpan WorkDuration => TimeSpan.FromMinutes(WorkMinutes);

    public bool HasCheckedIn => CheckInTime.HasValue;

    public bool HasCheckedOut => CheckOutTime.HasValue;
}
