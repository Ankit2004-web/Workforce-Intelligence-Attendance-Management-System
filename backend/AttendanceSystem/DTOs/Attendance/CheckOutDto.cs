namespace AttendanceSystem.DTOs.Attendance;

public class CheckOutDto
{
    public Guid EmployeePublicId { get; set; }

    public DateTime CheckOutTime { get; set; }

    public string? DeviceInfo { get; set; }
}
