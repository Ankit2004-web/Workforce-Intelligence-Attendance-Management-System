using AttendanceSystem.DTOs.Settings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/settings")]
[Authorize(Roles = "Admin,HR")]
public sealed class SettingsController(ISettingsService settingsService) : ControllerBase{
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SettingsDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<SettingsDto>>>> GetSettings(
        [FromQuery(Name = "group")] string? settingGroup,
        CancellationToken cancellationToken = default)
    {
        var result = await settingsService.GetSettingsAsync(settingGroup, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<SettingsDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<SettingsDto>>.Ok(result.Value!));
    }

    [HttpPut]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<SettingsDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<SettingsDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<SettingsDto>>> Update(
        [FromBody] UpdateSettingsDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await settingsService.UpdateSettingsAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<SettingsDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<SettingsDto>.Ok(result.Value!));
    }

    [HttpPut("batch")]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SettingsDto>>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<SettingsDto>>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<SettingsDto>>>> BatchUpdate(
        [FromBody] BatchUpdateSettingsDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await settingsService.BatchUpdateSettingsAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<SettingsDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<SettingsDto>>.Ok(result.Value!));
    }

    [HttpPost("teams/test")]
    [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<string>>> TestTeamsWebhook(
        [FromBody] TestTeamsWebhookDto? request,
        CancellationToken cancellationToken = default)
    {
        var result = await settingsService.TestTeamsWebhookAsync(request?.WebhookUrl, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<string>.Fail(result.Error!));
        }

        return Ok(ApiResponse<string>.Ok(result.Value!));
    }
}
