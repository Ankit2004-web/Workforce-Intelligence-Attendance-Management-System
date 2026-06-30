using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Shifts;
using AttendanceSystem.Handlers.Queries.Shifts;
using AttendanceSystem.Services.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

/// <summary>
/// Read-only shift templates for employee working-shift assignment (not a shift management module).
/// </summary>
[ApiController]
[Route("api/shifts")]
[Authorize]
public sealed class ShiftController(
    IMediator mediator,
    IShiftService shiftService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<ShiftDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<ShiftDto>>>> GetShiftTemplates(
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetShiftsQuery(), cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<ShiftDto>>.FromResult(result));
    }

    [HttpGet("{publicId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<ShiftDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<ShiftDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<ShiftDto>>> GetShiftTemplate(
        Guid publicId,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetShiftByIdQuery { PublicId = publicId }, cancellationToken);

        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<ShiftDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<ShiftDto>.Ok(result.Value!));
    }

    [HttpGet("assignments")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<ShiftAssignmentDto>>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<ShiftAssignmentDto>>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<ShiftAssignmentDto>>>> GetAssignments(
        [FromQuery] DateOnly from,
        [FromQuery] DateOnly to,
        [FromQuery] Guid? department,
        CancellationToken cancellationToken = default)
    {
        var result = await shiftService.GetAssignmentsAsync(from, to, department, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<ShiftAssignmentDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<ShiftAssignmentDto>>.Ok(result.Value!));
    }

    [HttpPost("assignments")]
    [Authorize(Roles = "Admin,HR,Manager")]
    [ProducesResponseType(typeof(ApiResponse<ShiftAssignmentDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<ShiftAssignmentDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<ShiftAssignmentDto>>> CreateAssignment(
        [FromBody] CreateShiftAssignmentDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await shiftService.CreateAssignmentAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<ShiftAssignmentDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<ShiftAssignmentDto>.Ok(result.Value!));
    }

    [HttpGet("calendar")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<ShiftCalendarItemDto>>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<ShiftCalendarItemDto>>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<ShiftCalendarItemDto>>>> GetCalendar(
        [FromQuery] DateOnly from,
        [FromQuery] DateOnly to,
        CancellationToken cancellationToken = default)
    {
        var result = await shiftService.GetCalendarAsync(from, to, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<ShiftCalendarItemDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<ShiftCalendarItemDto>>.Ok(result.Value!));
    }
}
