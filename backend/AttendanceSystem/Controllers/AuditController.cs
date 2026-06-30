using AttendanceSystem.DTOs.Audit;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/audit")]
[Authorize]
public sealed class AuditController(IAuditService auditService) : ControllerBase
{
    [HttpGet("recent")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<AuditLogDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<AuditLogDto>>>> GetRecent(
        [FromQuery] int limit = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await auditService.GetRecentAsync(limit, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<AuditLogDto>>.FromResult(result));
    }
}
