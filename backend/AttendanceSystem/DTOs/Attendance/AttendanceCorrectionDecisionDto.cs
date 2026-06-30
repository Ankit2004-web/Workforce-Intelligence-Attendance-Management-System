namespace AttendanceSystem.DTOs.Attendance;

public class AttendanceCorrectionDecisionDto
{
    public Guid? ReviewerUserPublicId { get; set; }

    public string? ReviewComments { get; set; }
}
