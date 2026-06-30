using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class ShiftAssignment : PublicEntity
{
    public long EmployeeId { get; set; }

    public long ShiftId { get; set; }

    public DateOnly EffectiveFrom { get; set; }

    public DateOnly? EffectiveTo { get; set; }

    public long? AssignedByUserId { get; set; }

    public string? Notes { get; set; }

    public bool IsActive { get; set; } = true;

    public Employee Employee { get; set; } = null!;

    public Shift Shift { get; set; } = null!;

    public User? AssignedByUser { get; set; }

    public bool IsEffectiveOn(DateOnly date) =>
        IsActive
        && date >= EffectiveFrom
        && (EffectiveTo is null || date <= EffectiveTo.Value);
}
