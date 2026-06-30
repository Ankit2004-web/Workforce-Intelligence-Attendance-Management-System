namespace AttendanceSystem.DTOs.Reports;

public class ReportDefinitionDto
{
    public string ReportCode { get; set; } = string.Empty;

    public string ReportName { get; set; } = string.Empty;

    public string ReportCategory { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string DefaultFormat { get; set; } = "Excel";
}
