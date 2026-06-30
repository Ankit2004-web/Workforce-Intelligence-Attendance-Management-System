using AttendanceSystem.DTOs.Reports;

namespace AttendanceSystem.Helpers.Constants;

/// <summary>
/// Newmark India workforce report catalog (aligned with dbo.ReportDefinitions).
/// </summary>
public static class NewmarkReports
{
    public static IReadOnlyList<ReportDefinitionDto> AvailableReports { get; } =
    [
        new ReportDefinitionDto
        {
            ReportCode = "NWM-ATTENDANCE",
            ReportName = "Newmark Attendance Compliance Report",
            ReportCategory = "Attendance",
            Description = "Daily and weekly attendance compliance across Bengaluru, Hyderabad, Chennai, Mumbai, Pune, and Gurgaon.",
            DefaultFormat = "Excel"
        },
        new ReportDefinitionDto
        {
            ReportCode = "NWM-LEAVE",
            ReportName = "Newmark Leave Utilization Analytics",
            ReportCategory = "Leave",
            Description = "CL, SL, EL, and CO utilization trends for Technology, HR, Finance, and Operations.",
            DefaultFormat = "Excel"
        },
        new ReportDefinitionDto
        {
            ReportCode = "NWM-WORKFORCE",
            ReportName = "Newmark Workforce Intelligence Dashboard",
            ReportCategory = "Workforce",
            Description = "Executive KPIs for headcount, attendance, and leave across Newmark India locations.",
            DefaultFormat = "PDF"
        }
    ];
}
