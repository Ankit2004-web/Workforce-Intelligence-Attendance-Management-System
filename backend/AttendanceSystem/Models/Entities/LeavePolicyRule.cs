namespace AttendanceSystem.Models.Entities;

public class LeavePolicyRule
{
    public long Id { get; set; }

    public long LeavePolicyId { get; set; }

    public string LeaveTypeCode { get; set; } = string.Empty;

    public string LeaveTypeName { get; set; } = string.Empty;

    public decimal? MaxDaysPerYear { get; set; }

    public bool IsActive { get; set; } = true;

    public int DisplayOrder { get; set; }

    public LeavePolicy LeavePolicy { get; set; } = null!;
}
