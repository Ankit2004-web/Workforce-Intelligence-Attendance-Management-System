namespace AttendanceSystem.DTOs.Leave;

public class LeaveBalanceDto
{
    /// <summary>e.g. EL, CL, SL, CO</summary>
    public string LeaveTypeCode { get; set; } = string.Empty;

    /// <summary>e.g. Earned Leave, Casual Leave</summary>
    public string LeaveTypeName { get; set; } = string.Empty;

    public int BalanceYear { get; set; }

    public decimal EntitledDays { get; set; }

    public decimal UsedDays { get; set; }

    public decimal PendingDays { get; set; }

    public decimal CarriedForwardDays { get; set; }

    public decimal AvailableDays { get; set; }
}
