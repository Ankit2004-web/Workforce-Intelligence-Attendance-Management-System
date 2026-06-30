namespace AttendanceSystem.DTOs.Attendance;

public class AttendanceCorrectionDto
{
    public Guid PublicId { get; set; }

    public string EmployeeName { get; set; } = string.Empty;

    public string EmployeeCode { get; set; } = string.Empty;

    public DateOnly AttendanceDate { get; set; }

    public string RequestedChange { get; set; } = string.Empty;

    public string? Reason { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime SubmittedAt { get; set; }
}
