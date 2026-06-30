using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Reports;
using AttendanceSystem.Handlers.Queries.Reports;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize]
public sealed class ReportController(IMediator mediator) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<ReportDefinitionDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<ReportDefinitionDto>>>> GetAvailableReports(
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetAvailableReportsQuery(), cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<ReportDefinitionDto>>.FromResult(result));
    }
}
