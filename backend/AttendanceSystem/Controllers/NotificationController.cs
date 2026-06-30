using AttendanceSystem.DTOs.Notifications;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public sealed class NotificationController(
    INotificationService notificationService,
    ICurrentUserService currentUserService) : ControllerBase
{
    [HttpGet("me")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<NotificationDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<NotificationDto>>>> GetMine(
        [FromQuery] string? status,
        CancellationToken cancellationToken = default)
    {
        if (!currentUserService.UserId.HasValue)
        {
            return Unauthorized(ApiResponse<IReadOnlyList<NotificationDto>>.Fail("Authenticated user context is missing."));
        }

        var result = await notificationService.GetNotificationsAsync(
            currentUserService.UserId.Value,
            status,
            currentUserService.Roles,
            cancellationToken);

        return Ok(ApiResponse<IReadOnlyList<NotificationDto>>.FromResult(result));
    }

    [HttpPatch("{publicId:guid}/read")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> MarkAsRead(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        var result = await notificationService.MarkAsReadAsync(publicId, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("Notification marked as read."));
    }

    [HttpPatch("read-all")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> MarkAllAsRead(
        CancellationToken cancellationToken = default)
    {
        if (!currentUserService.UserId.HasValue)
        {
            return Unauthorized(ApiResponse.Fail("Authenticated user context is missing."));
        }

        var result = await notificationService.MarkAllAsReadAsync(
            currentUserService.UserId.Value,
            cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("All notifications marked as read."));
    }

    [HttpPatch("{publicId:guid}/archive")]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> Archive(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        var result = await notificationService.ArchiveAsync(publicId, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("Notification archived."));
    }

    [HttpGet("preferences")]
    [ProducesResponseType(typeof(ApiResponse<NotificationPreferencesDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<NotificationPreferencesDto>>> GetPreferences(
        CancellationToken cancellationToken = default)
    {
        if (!currentUserService.UserId.HasValue)
        {
            return Unauthorized(ApiResponse<NotificationPreferencesDto>.Fail("Authenticated user context is missing."));
        }

        var result = await notificationService.GetPreferencesAsync(
            currentUserService.UserId.Value,
            cancellationToken);
        return Ok(ApiResponse<NotificationPreferencesDto>.FromResult(result));
    }

    [HttpPut("preferences")]
    [ProducesResponseType(typeof(ApiResponse<NotificationPreferencesDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<NotificationPreferencesDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<NotificationPreferencesDto>>> UpdatePreferences(
        [FromBody] UpdateNotificationPreferencesDto request,
        CancellationToken cancellationToken = default)
    {
        if (!currentUserService.UserId.HasValue)
        {
            return Unauthorized(ApiResponse<NotificationPreferencesDto>.Fail("Authenticated user context is missing."));
        }

        var result = await notificationService.UpdatePreferencesAsync(
            currentUserService.UserId.Value,
            request,
            cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<NotificationPreferencesDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<NotificationPreferencesDto>.Ok(result.Value!));
    }
}
