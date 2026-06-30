namespace AttendanceSystem.DTOs.Leave;

public class CreateLeaveRequestDto
{
    public Guid EmployeePublicId { get; set; }

    /// <summary>Leave type code e.g. EL, SL, CL</summary>
    public string LeaveTypeCode { get; set; } = string.Empty;

    public DateOnly StartDate { get; set; }

    public DateOnly EndDate { get; set; }

    /// <summary>e.g. Family function in Pune</summary>
    public string? Reason { get; set; }
}
