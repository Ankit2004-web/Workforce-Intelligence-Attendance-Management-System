using AttendanceSystem.DTOs.Permissions;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/permissions")]
[Authorize]
public sealed class PermissionController(IPermissionService permissionService) : ControllerBase
{
    [HttpGet("matrix")]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<PermissionMatrixDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<PermissionMatrixDto>>> GetMatrix(
        CancellationToken cancellationToken = default)
    {
        var result = await permissionService.GetMatrixAsync(cancellationToken);
        return Ok(ApiResponse<PermissionMatrixDto>.FromResult(result));
    }

    [HttpPut("matrix")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> UpdateMatrix(
        [FromBody] UpdatePermissionMatrixDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await permissionService.UpdateMatrixAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("Permission matrix updated."));
    }

    [HttpPut("matrix/batch")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> BatchUpdateMatrix(
        [FromBody] BatchUpdatePermissionMatrixDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await permissionService.BatchUpdateMatrixAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("Permission matrix updated."));
    }
}
