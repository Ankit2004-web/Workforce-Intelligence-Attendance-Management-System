using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Reports;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Interfaces;

public interface IReportService
{
    Task<Result<IReadOnlyList<ReportDefinitionDto>>> GetAvailableReportsAsync(
        CancellationToken cancellationToken = default);
}
