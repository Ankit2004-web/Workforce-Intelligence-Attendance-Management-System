using AttendanceSystem.Data;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Configuration;

/// <summary>
/// Keeps leave balances and shift schedules from stopping at a month or year boundary.
/// </summary>
public static class WorkforceContinuity
{
    private static readonly (string Code, string Name, decimal Days)[] LeaveCatalog =
    [
        ("CASUAL", "Casual Leave", 9m),
        ("EARNED", "Earned Leave", 15m),
        ("SICK", "Sick Leave", 9m),
        ("FLOATER", "Floater Holiday", 2m),
        ("BEREAVEMENT", "Bereavement Leave", 5m),
        ("PATERNITY", "Paternity Leave", 5m),
        ("MATERNITY", "Maternity Leave", 5m),
    ];

    private static readonly (string Code, string Name, TimeOnly Start, TimeOnly End, bool Overnight, string Color)[] ShiftCatalog =
    [
        ("MORNING", "Morning Shift", new TimeOnly(9, 0), new TimeOnly(18, 0), false, "#1F6FEB"),
        ("EVENING", "Evening Shift", new TimeOnly(14, 0), new TimeOnly(23, 0), false, "#F59E0B"),
        ("NIGHT", "Night Shift", new TimeOnly(22, 0), new TimeOnly(7, 0), true, "#7C3AED"),
        ("GENERAL", "General Shift", new TimeOnly(10, 0), new TimeOnly(19, 0), false, "#0E9F6E"),
    ];

    public static async Task EnsureAsync(
        ApplicationDbContext db,
        DateTime asOf,
        CancellationToken cancellationToken = default)
    {
        await EnsureReferenceDataAsync(db, asOf, cancellationToken);
        await EnsureLeaveTypesAsync(db, cancellationToken);
        await EnsureLeaveYearAsync(db, asOf.Year, asOf, cancellationToken);
        await EnsureLeaveYearAsync(db, asOf.Year + 1, asOf, cancellationToken);
        await EnsureShiftsAsync(db, asOf, cancellationToken);
    }

    private static async Task EnsureReferenceDataAsync(
        ApplicationDbContext db,
        DateTime asOf,
        CancellationToken cancellationToken)
    {
        if (!await db.Locations.AnyAsync(cancellationToken))
        {
            db.Locations.Add(new Location
            {
                PublicId = Guid.NewGuid(),
                LocationCode = "BLR",
                LocationName = "Bengaluru",
                TimeZoneId = "Asia/Kolkata",
                IsActive = true,
                CreatedAt = asOf,
                RowVersion = Stamp(db),
            });
            await db.SaveChangesAsync(cancellationToken);
        }

        if (!await db.LeavePolicies.AnyAsync(policy => policy.Status == "Published", cancellationToken))
        {
            var policy = new LeavePolicy
            {
                PolicyVersion = 1,
                AnnualLeaveDays = 15,
                SickLeaveDays = 9,
                CarryForwardMaxDays = 5,
                ApprovalLevels = 1,
                Status = "Published",
                PublishedAt = asOf,
                CreatedAt = asOf,
            };
            var order = 1;
            foreach (var item in LeaveCatalog)
            {
                policy.Rules.Add(new LeavePolicyRule
                {
                    LeaveTypeCode = item.Code,
                    LeaveTypeName = item.Name,
                    MaxDaysPerYear = item.Days,
                    IsActive = true,
                    DisplayOrder = order++,
                });
            }

            db.LeavePolicies.Add(policy);
            await db.SaveChangesAsync(cancellationToken);
        }

        var notificationTypes = new (string Code, string Name, NotificationCategory Category, string Route)[]
        {
            ("CHECK_IN_REMINDER", "Check-In Reminder", NotificationCategory.Attendance, "/attendance"),
            ("MISSED_CHECKOUT", "Missed Check-Out", NotificationCategory.Attendance, "/attendance"),
            ("LATE_ARRIVAL", "Late Arrival", NotificationCategory.Attendance, "/attendance/history"),
            ("LEAVE_APPROVED", "Leave Approved", NotificationCategory.Leave, "/leave/history"),
            ("LEAVE_REJECTED", "Leave Rejected", NotificationCategory.Leave, "/leave/history"),
            ("LEAVE_PENDING", "Leave Pending", NotificationCategory.Leave, "/leave/approval"),
            ("SHIFT_ASSIGNED", "Shift Assigned", NotificationCategory.Shift, "/shift/calendar"),
            ("SHIFT_UPDATED", "Shift Updated", NotificationCategory.Shift, "/shift/assignment"),
            ("PASSWORD_CHANGED", "Password Changed", NotificationCategory.System, "/settings/profile"),
            ("SECURITY_ALERT", "Security Alert", NotificationCategory.System, "/settings/system"),
            ("NEW_ROLE_ASSIGNED", "New Role Assigned", NotificationCategory.System, "/roles"),
            ("USER_ADDED", "New User Added", NotificationCategory.System, "/employees"),
        };
        var existingCodes = (await db.NotificationTypes.Select(type => type.TypeCode).ToListAsync(cancellationToken))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
        foreach (var item in notificationTypes)
        {
            if (!existingCodes.Add(item.Code))
            {
                continue;
            }

            db.NotificationTypes.Add(new NotificationType
            {
                TypeCode = item.Code,
                TypeName = item.Name,
                Category = item.Category,
                ModuleReference = item.Route,
                IsActive = true,
            });
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task EnsureLeaveTypesAsync(ApplicationDbContext db, CancellationToken cancellationToken)
    {
        var existingTypes = await db.LeaveTypes.ToListAsync(cancellationToken);
        foreach (var item in LeaveCatalog)
        {
            if (existingTypes.Any(type => type.LeaveTypeCode == item.Code))
            {
                continue;
            }

            var created = new LeaveType
            {
                LeaveTypeCode = item.Code,
                LeaveTypeName = item.Name,
                IsPaid = true,
                MaxDaysPerYear = item.Days,
                RequiresApproval = true,
                IsActive = true,
            };
            db.LeaveTypes.Add(created);
            existingTypes.Add(created);
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task EnsureLeaveYearAsync(
        ApplicationDbContext db,
        int year,
        DateTime asOf,
        CancellationToken cancellationToken)
    {
        var types = await db.LeaveTypes.Where(type => type.IsActive).ToListAsync(cancellationToken);
        var employees = await db.Employees
            .Select(employee => new { employee.Id, employee.Gender })
            .ToListAsync(cancellationToken);
        var owned = (await db.LeaveBalances
            .Where(balance => balance.BalanceYear == year)
            .Select(balance => new { balance.EmployeeId, balance.LeaveTypeId })
            .ToListAsync(cancellationToken))
            .Select(balance => (balance.EmployeeId, balance.LeaveTypeId))
            .ToHashSet();

        foreach (var employee in employees)
        {
            foreach (var type in types.Where(type => LeaveApplies(type.LeaveTypeCode, employee.Gender)))
            {
                if (!owned.Add((employee.Id, type.Id)))
                {
                    continue;
                }

                var days = LeaveCatalog.FirstOrDefault(item => item.Code == type.LeaveTypeCode).Days;
                db.LeaveBalances.Add(new LeaveBalance
                {
                    EmployeeId = employee.Id,
                    LeaveTypeId = type.Id,
                    BalanceYear = year,
                    EntitledDays = days == 0 ? type.MaxDaysPerYear ?? 0 : days,
                    UsedDays = 0,
                    PendingDays = 0,
                    CarriedForwardDays = 0,
                    UpdatedAt = asOf,
                    RowVersion = Stamp(db),
                });
            }
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task EnsureShiftsAsync(
        ApplicationDbContext db,
        DateTime asOf,
        CancellationToken cancellationToken)
    {
        var shifts = await db.Shifts.ToListAsync(cancellationToken);
        foreach (var item in ShiftCatalog)
        {
            if (shifts.Any(shift => shift.TemplateCode == item.Code))
            {
                continue;
            }

            var created = new Shift
            {
                PublicId = Guid.NewGuid(),
                TemplateCode = item.Code,
                TemplateName = item.Name,
                StartTime = item.Start,
                EndTime = item.End,
                BreakMinutes = 60,
                IsOvernight = item.Overnight,
                ColorHex = item.Color,
                IsActive = true,
                CreatedAt = asOf,
                RowVersion = Stamp(db),
            };
            db.Shifts.Add(created);
            shifts.Add(created);
        }

        await db.SaveChangesAsync(cancellationToken);

        var yearBounded = await db.ShiftAssignments
            .Where(assignment => assignment.IsActive && assignment.EffectiveTo != null)
            .ToListAsync(cancellationToken);
        foreach (var assignment in yearBounded)
        {
            var end = assignment.EffectiveTo!.Value;
            if (assignment.EffectiveFrom is { Month: 1, Day: 1 }
                && end is { Month: 12, Day: 31 }
                && end.Year == assignment.EffectiveFrom.Year)
            {
                assignment.EffectiveTo = null;
            }
        }

        await db.SaveChangesAsync(cancellationToken);

        var employees = await db.Employees.OrderBy(employee => employee.Id).ToListAsync(cancellationToken);
        var coveredIds = (await db.ShiftAssignments
            .Where(assignment => assignment.IsActive && assignment.EffectiveTo == null)
            .Select(assignment => assignment.EmployeeId)
            .ToListAsync(cancellationToken)).ToHashSet();
        var adminId = await db.Users
            .Where(user => user.Username == "admin")
            .Select(user => (long?)user.Id)
            .FirstOrDefaultAsync(cancellationToken);
        var rotation = new[] { "MORNING", "EVENING", "NIGHT", "GENERAL" };
        var start = new DateOnly(asOf.Year, 1, 1);

        for (var index = 0; index < employees.Count; index++)
        {
            var employee = employees[index];
            var shift = shifts.First(item => item.TemplateCode == rotation[index % rotation.Length]);
            if (employee.WorkingShiftTemplateId is null)
            {
                employee.WorkingShiftTemplateId = shift.Id;
            }

            if (!coveredIds.Add(employee.Id))
            {
                continue;
            }

            db.ShiftAssignments.Add(new ShiftAssignment
            {
                PublicId = Guid.NewGuid(),
                EmployeeId = employee.Id,
                ShiftId = employee.WorkingShiftTemplateId ?? shift.Id,
                EffectiveFrom = start,
                EffectiveTo = null,
                AssignedByUserId = adminId,
                IsActive = true,
                CreatedAt = asOf,
                RowVersion = Stamp(db),
            });
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static bool LeaveApplies(string leaveTypeCode, string? gender)
    {
        var isFemale = string.Equals(gender, "Female", StringComparison.OrdinalIgnoreCase);
        if (isFemale && leaveTypeCode == "PATERNITY")
        {
            return false;
        }

        return isFemale || leaveTypeCode != "MATERNITY";
    }

    private static byte[] Stamp(ApplicationDbContext db)
    {
        return db.Database.IsNpgsql() ? [1] : [];
    }
}
