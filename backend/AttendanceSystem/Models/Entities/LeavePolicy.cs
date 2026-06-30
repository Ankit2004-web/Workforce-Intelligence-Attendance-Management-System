namespace AttendanceSystem.Models.Entities;

public class LeavePolicy
{
    public long Id { get; set; }

    public int PolicyVersion { get; set; }

    public decimal AnnualLeaveDays { get; set; }

    public decimal SickLeaveDays { get; set; }

    public decimal CarryForwardMaxDays { get; set; } = 5;

    public string? CarryForwardRules { get; set; }

    public int ApprovalLevels { get; set; } = 2;

    public string Status { get; set; } = "Draft";

    public DateTime? PublishedAt { get; set; }

    public long? PublishedByUserId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<LeavePolicyRule> Rules { get; set; } = [];
}
