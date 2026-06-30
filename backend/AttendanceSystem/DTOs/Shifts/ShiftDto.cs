namespace AttendanceSystem.DTOs.Shifts;

/// <summary>
/// Shift template. Example: General Shift IST 09:00–18:00, Hyderabad DC.
/// </summary>
public class ShiftDto
{
    public Guid PublicId { get; set; }

    /// <summary>e.g. GEN-IST-9-6</summary>
    public string TemplateCode { get; set; } = string.Empty;

    /// <summary>e.g. General Shift (9 AM – 6 PM IST)</summary>
    public string TemplateName { get; set; } = string.Empty;

    public TimeOnly StartTime { get; set; }

    public TimeOnly EndTime { get; set; }

    public int BreakMinutes { get; set; }

    public bool IsOvernight { get; set; }

    public bool IsActive { get; set; }
}
