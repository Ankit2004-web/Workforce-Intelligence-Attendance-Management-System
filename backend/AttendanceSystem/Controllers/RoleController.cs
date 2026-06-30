using AttendanceSystem.DTOs.Roles;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/roles")]
[Authorize]
public sealed class RoleController(IRoleService roleService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<RoleDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<RoleDto>>>> GetRoles(
        CancellationToken cancellationToken = default)
    {
        var result = await roleService.GetRolesAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<RoleDto>>.FromResult(result));
    }

    [HttpGet("{publicId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<RoleDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<RoleDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<RoleDto>>> GetRole(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        var result = await roleService.GetByPublicIdAsync(publicId, cancellationToken);
        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<RoleDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<RoleDto>.Ok(result.Value!));
    }

    [HttpGet("{publicId:guid}/permissions")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<RolePermissionDto>>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<RolePermissionDto>>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<RolePermissionDto>>>> GetRolePermissions(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        var result = await roleService.GetRolePermissionsAsync(publicId, cancellationToken);
        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<IReadOnlyList<RolePermissionDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<RolePermissionDto>>.Ok(result.Value!));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ApiResponse<RoleDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<RoleDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<RoleDto>>> CreateRole(
        [FromBody] CreateRoleDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await roleService.CreateRoleAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<RoleDto>.Fail(result.Error!));
        }

        return CreatedAtAction(
            nameof(GetRole),
            new { publicId = result.Value!.PublicId },
            ApiResponse<RoleDto>.Ok(result.Value));
    }

    [HttpPut("{publicId:guid}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ApiResponse<RoleDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<RoleDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<RoleDto>>> UpdateRole(
        Guid publicId,
        [FromBody] UpdateRoleDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await roleService.UpdateRoleAsync(publicId, request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<RoleDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<RoleDto>.Ok(result.Value!));
    }
}
