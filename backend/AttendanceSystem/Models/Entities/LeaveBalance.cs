using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

public class LeaveBalance : VersionedEntity
{
    public long EmployeeId { get; set; }

    public long LeaveTypeId { get; set; }

    public int BalanceYear { get; set; }

    public decimal EntitledDays { get; set; }

    public decimal UsedDays { get; set; }

    public decimal PendingDays { get; set; }

    public decimal CarriedForwardDays { get; set; }

    public Employee Employee { get; set; } = null!;

    public LeaveType LeaveType { get; set; } = null!;

    public decimal AvailableDays => EntitledDays + CarriedForwardDays - UsedDays - PendingDays;

    public decimal TotalEntitlement => EntitledDays + CarriedForwardDays;
}
