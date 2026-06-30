namespace AttendanceSystem.DTOs.Attendance;

public class BreakActionDto
{
    public Guid EmployeePublicId { get; set; }

    public DateTime EventTime { get; set; }

    public string? DeviceInfo { get; set; }
}
