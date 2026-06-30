using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Handlers.Queries.Auth;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

/// <summary>
/// Temporary endpoint for verifying JWT middleware configuration.
/// </summary>
[ApiController]
[Route("api/test")]
[Authorize]
public sealed class TestAuthController(IMediator mediator) : ControllerBase
{
    [HttpGet("auth")]
    [ProducesResponseType(typeof(ApiResponse<CurrentUserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<CurrentUserDto>), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ApiResponse<CurrentUserDto>>> GetCurrentUser(
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetCurrentUserQuery(), cancellationToken);

        if (!result.IsSuccess)
        {
            return Unauthorized(ApiResponse<CurrentUserDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<CurrentUserDto>.Ok(result.Value!));
    }
}
