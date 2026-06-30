namespace AttendanceSystem.DTOs.Attendance;

public class CheckInDto
{
    public Guid EmployeePublicId { get; set; }

    public DateTime CheckInTime { get; set; }

    /// <summary>e.g. Bengaluru DC, Gate 3 biometric</summary>
    public string? LocationNote { get; set; }

    public string? DeviceInfo { get; set; }
}
