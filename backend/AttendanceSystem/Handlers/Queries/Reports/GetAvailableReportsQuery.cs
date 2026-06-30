using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Reports;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Reports;

public sealed class GetAvailableReportsQuery : IQuery<IReadOnlyList<ReportDefinitionDto>>;

public sealed class GetAvailableReportsQueryHandler(IReportService reportService)
    : IRequestHandler<GetAvailableReportsQuery, Result<IReadOnlyList<ReportDefinitionDto>>>
{
    public Task<Result<IReadOnlyList<ReportDefinitionDto>>> Handle(
        GetAvailableReportsQuery request,
        CancellationToken cancellationToken)
    {
        return reportService.GetAvailableReportsAsync(cancellationToken);
    }
}
