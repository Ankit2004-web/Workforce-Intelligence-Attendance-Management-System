using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Helpers;

public static class CompanyWorkPolicy
{
    public const int ShiftGraceMinutes = 15;

    public static bool IsWeeklyOff(DateOnly date) =>
        date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday;

    public static (TimeOnly ShiftStart, TimeOnly GraceEnd) ResolveShiftSchedule(Employee employee)
    {
        if (employee.WorkingShiftTemplate is { } shift)
        {
            var start = shift.StartTime;
            return (start, start.AddMinutes(ShiftGraceMinutes));
        }

        var dept = employee.Department?.DepartmentName ?? string.Empty;
        if (dept.Equals("Graphics", StringComparison.OrdinalIgnoreCase))
        {
            var start = new TimeOnly(15, 0);
            return (start, start.AddMinutes(ShiftGraceMinutes));
        }

        if (dept.Equals("Technology", StringComparison.OrdinalIgnoreCase)
            || dept.Equals("IT", StringComparison.OrdinalIgnoreCase)
            || dept.Equals("Engineering", StringComparison.OrdinalIgnoreCase))
        {
            var start = new TimeOnly(12, 0);
            return (start, start.AddMinutes(ShiftGraceMinutes));
        }

        var defaultStart = new TimeOnly(10, 0);
        return (defaultStart, defaultStart.AddMinutes(ShiftGraceMinutes));
    }
}
