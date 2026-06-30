using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class LeaveApprovalStep
{
    public long Id { get; set; }

    public long LeaveRequestId { get; set; }

    public int ApprovalLevel { get; set; }

    public long ApproverUserId { get; set; }

    public LeaveApprovalStepStatus Status { get; set; } = LeaveApprovalStepStatus.Pending;

    public DateTime? ActionAt { get; set; }

    public string? Comments { get; set; }

    public LeaveRequest LeaveRequest { get; set; } = null!;

    public User ApproverUser { get; set; } = null!;
}
