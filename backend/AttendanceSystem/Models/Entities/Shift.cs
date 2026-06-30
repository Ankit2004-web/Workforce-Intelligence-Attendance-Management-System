using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Models.Entities;

/// <summary>
/// Shift template definition. Maps to wf.ShiftTemplates.
/// </summary>
public class Shift : PublicEntity
{
    public string TemplateCode { get; set; } = string.Empty;

    public string TemplateName { get; set; } = string.Empty;

    public TimeOnly StartTime { get; set; }

    public TimeOnly EndTime { get; set; }

    public int BreakMinutes { get; set; } = 60;

    public bool IsOvernight { get; set; }

    public string? ColorHex { get; set; }

    public bool IsActive { get; set; } = true;

    public ICollection<ShiftAssignment> Assignments { get; set; } = [];

    public ICollection<Attendance> AttendanceRecords { get; set; } = [];

    public TimeSpan ScheduledDuration
    {
        get
        {
            var duration = EndTime - StartTime;
            if (IsOvernight && duration <= TimeSpan.Zero)
            {
                duration = duration.Add(TimeSpan.FromHours(24));
            }

            return duration - TimeSpan.FromMinutes(BreakMinutes);
        }
    }
}
