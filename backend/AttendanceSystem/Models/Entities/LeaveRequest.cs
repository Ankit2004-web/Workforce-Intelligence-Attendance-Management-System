using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class LeaveRequest : PublicEntity
{
    public long EmployeeId { get; set; }

    public long LeaveTypeId { get; set; }

    public DateOnly StartDate { get; set; }

    public DateOnly EndDate { get; set; }

    public decimal TotalDays { get; set; }

    public string? Reason { get; set; }

    public LeaveRequestStatus Status { get; set; } = LeaveRequestStatus.Pending;

    public DateTime SubmittedAt { get; set; }

    public long? ApprovedByUserId { get; set; }

    public DateTime? ApprovedAt { get; set; }

    public string? RejectionReason { get; set; }

    public Employee Employee { get; set; } = null!;

    public LeaveType LeaveType { get; set; } = null!;

    public User? ApprovedByUser { get; set; }

    public ICollection<LeaveApprovalStep> ApprovalSteps { get; set; } = [];

    public bool IsPending => Status == LeaveRequestStatus.Pending;

    public bool IsApproved => Status == LeaveRequestStatus.Approved;

    public int DurationInCalendarDays => EndDate.DayNumber - StartDate.DayNumber + 1;
}
