namespace AttendanceSystem.DTOs.Leave;

public class LeaveRejectionDto
{
    public Guid ApproverUserPublicId { get; set; }

    public string RejectionReason { get; set; } = string.Empty;
}
