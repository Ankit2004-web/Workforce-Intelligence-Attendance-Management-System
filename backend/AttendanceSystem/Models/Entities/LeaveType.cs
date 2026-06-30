using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class LeaveType : BaseEntity
{
    public string LeaveTypeCode { get; set; } = string.Empty;

    public string LeaveTypeName { get; set; } = string.Empty;

    public bool IsPaid { get; set; } = true;

    public decimal? MaxDaysPerYear { get; set; }

    public bool RequiresApproval { get; set; } = true;

    public bool IsActive { get; set; } = true;

    public ICollection<LeaveRequest> LeaveRequests { get; set; } = [];

    public ICollection<LeaveBalance> LeaveBalances { get; set; } = [];
}
