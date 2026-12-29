using AttendanceSystem.DTOs.Users;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Authorization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public sealed class UserController(IUserService userService) : ControllerBase
{
    [HttpGet]
    [RequirePermission("users:read")]
    [ProducesResponseType(typeof(ApiResponse<PaginatedResult<UserDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<PaginatedResult<UserDto>>>> GetUsers(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        CancellationToken cancellationToken = default)
    {
        var result = await userService.GetUsersAsync(pageNumber, pageSize, search, cancellationToken);
        return Ok(ApiResponse<PaginatedResult<UserDto>>.FromResult(result));
    }

    [HttpGet("{publicId:guid}")]
    [RequirePermission("users:read")]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<UserDto>>> GetUserById(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        var result = await userService.GetUserByIdAsync(publicId, cancellationToken);
        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<UserDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<UserDto>.Ok(result.Value!));
    }

    [HttpPatch("{publicId:guid}/status")]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<UserDto>>> UpdateStatus(
        Guid publicId,
        [FromBody] UpdateUserStatusDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await userService.UpdateStatusAsync(publicId, request.Status, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<UserDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<UserDto>.Ok(result.Value!));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,HR,Manager")]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<UserDto>>> CreateUser(
        [FromBody] CreateUserDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await userService.CreateUserAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<UserDto>.Fail(result.Error!));
        }

        return CreatedAtAction(
            nameof(GetUserById),
            new { publicId = result.Value!.PublicId },
            ApiResponse<UserDto>.Ok(result.Value));
    }

    [HttpPut("{publicId:guid}")]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<UserDto>>> UpdateUser(
        Guid publicId,
        [FromBody] UpdateUserDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await userService.UpdateUserAsync(publicId, request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<UserDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<UserDto>.Ok(result.Value!));
    }
}
