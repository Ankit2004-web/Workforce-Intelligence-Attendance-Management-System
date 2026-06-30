namespace AttendanceSystem.DTOs.Shifts;

public class CreateShiftAssignmentDto
{
    public Guid EmployeePublicId { get; set; }

    public Guid ShiftPublicId { get; set; }

    public DateOnly EffectiveFrom { get; set; }

    public DateOnly? EffectiveTo { get; set; }

    public Guid? AssignedByUserPublicId { get; set; }

    public string? Notes { get; set; }
}
