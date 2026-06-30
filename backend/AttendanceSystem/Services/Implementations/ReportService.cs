using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Reports;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class ReportService(ILogger<ReportService> logger) : IReportService
{
    public Task<Result<IReadOnlyList<ReportDefinitionDto>>> GetAvailableReportsAsync(
        CancellationToken cancellationToken = default)
    {
        try
        {
            logger.LogDebug("Returning Newmark workforce report catalog");
            return Task.FromResult(
                Result<IReadOnlyList<ReportDefinitionDto>>.Success(NewmarkReports.AvailableReports));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve Newmark report catalog");
            return Task.FromResult(
                Result<IReadOnlyList<ReportDefinitionDto>>.Failure("Unable to retrieve available reports."));
        }
    }
}
