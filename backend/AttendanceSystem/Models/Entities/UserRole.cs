namespace AttendanceSystem.Models.Entities;

public class UserRole
{
    public long Id { get; set; }

    public long UserId { get; set; }

    public long RoleId { get; set; }

    public DateOnly EffectiveFrom { get; set; }

    public DateOnly? EffectiveTo { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime AssignedAt { get; set; }

    public long? AssignedByUserId { get; set; }

    public User User { get; set; } = null!;

    public Role Role { get; set; } = null!;

    public bool IsEffectiveOn(DateOnly date) =>
        IsActive
        && date >= EffectiveFrom
        && (EffectiveTo is null || date <= EffectiveTo.Value);
}
