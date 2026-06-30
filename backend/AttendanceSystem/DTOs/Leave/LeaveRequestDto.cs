namespace AttendanceSystem.DTOs.Leave;

/// <summary>
/// Leave request read model. Example: Priya Sharma, Earned Leave, 2026-06-10 to 2026-06-12.
/// </summary>
public class LeaveRequestDto
{
    public Guid PublicId { get; set; }

    public Guid EmployeePublicId { get; set; }

    /// <summary>e.g. Priya Sharma</summary>
    public string EmployeeName { get; set; } = string.Empty;

    /// <summary>e.g. EMP-1001</summary>
    public string? EmployeeCode { get; set; }

    /// <summary>e.g. Technology, Human Resources</summary>
    public string? DepartmentName { get; set; }

    /// <summary>e.g. Earned Leave, Sick Leave</summary>
    public string LeaveTypeName { get; set; } = string.Empty;

    /// <summary>e.g. EARNED, CASUAL, SICK</summary>
    public string LeaveTypeCode { get; set; } = string.Empty;

    public DateOnly StartDate { get; set; }

    public DateOnly EndDate { get; set; }

    public decimal TotalDays { get; set; }

    public string? Reason { get; set; }

    /// <summary>e.g. Pending, Approved, Rejected</summary>
    public string Status { get; set; } = string.Empty;

    public DateTime SubmittedAt { get; set; }

    public string? ApprovedByName { get; set; }
}
