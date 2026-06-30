namespace AttendanceSystem.DTOs.Attendance;

/// <summary>
/// Daily attendance record. Example: Rajesh Kumar, Present, Bengaluru shift.
/// </summary>
public class AttendanceDto
{
    public Guid PublicId { get; set; }

    public Guid EmployeePublicId { get; set; }

    /// <summary>e.g. Rajesh Kumar</summary>
    public string EmployeeName { get; set; } = string.Empty;

    public DateOnly AttendanceDate { get; set; }

    public DateTime? CheckInTime { get; set; }

    public DateTime? CheckOutTime { get; set; }

    public int WorkMinutes { get; set; }

    public int BreakMinutes { get; set; }

    public DateTime? BreakStartTime { get; set; }

    public DateTime? BreakEndTime { get; set; }

    public bool IsOnBreak { get; set; }

    /// <summary>e.g. Present, Late, Half Day</summary>
    public string Status { get; set; } = string.Empty;

    public int LateMinutes { get; set; }

    /// <summary>e.g. Web Portal, Mobile</summary>
    public string? Source { get; set; }

    /// <summary>e.g. General Shift (09:00–18:00 IST)</summary>
    public string? ShiftName { get; set; }
}
