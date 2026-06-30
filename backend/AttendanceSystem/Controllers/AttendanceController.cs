using AttendanceSystem.Models.Common;
using AttendanceSystem.Handlers.Commands.Attendance;
using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Authorization;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/attendance")] ///api/attendance
[Authorize]
public sealed class AttendanceController(
    IMediator mediator,
    IAttendanceService attendanceService,
    IAttendanceCorrectionService attendanceCorrectionService,
    ICurrentUserService currentUserService) : ControllerBase
{
    [HttpPost("check-in")] //POST /api/attendance/check-in
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AttendanceDto>>> CheckIn( // handles login requests.
        [FromBody] CheckInDto request, //// Read data from request body.
        CancellationToken cancellationToken)  // used to cancel long - running requests.
    {
        var result = await mediator.Send(new CheckInCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<AttendanceDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceDto>.Ok(result.Value!));
    }

    [HttpPost("check-out")] //POST /api/attendance/check-out
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AttendanceDto>>> CheckOut(
        [FromBody] CheckOutDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new CheckOutCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<AttendanceDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceDto>.Ok(result.Value!));
    }

    [HttpPost("break-start")]
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AttendanceDto>>> BreakStart(
        [FromBody] BreakActionDto request,
        CancellationToken cancellationToken)
    {
        var result = await attendanceService.BreakStartAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<AttendanceDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceDto>.Ok(result.Value!));
    }

    [HttpPost("break-end")]
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AttendanceDto>>> BreakEnd(
        [FromBody] BreakActionDto request,
        CancellationToken cancellationToken)
    {
        var result = await attendanceService.BreakEndAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<AttendanceDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceDto>.Ok(result.Value!));
    }

    [HttpGet("today/{employeePublicId:guid}")] //GET /api/attendance/today/123e4567-e89b-12d3-a456-426614174000
    [ProducesResponseType(typeof(ApiResponse<AttendanceDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<AttendanceDto>>> GetToday(
        Guid employeePublicId,
        CancellationToken cancellationToken)
    {
        var result = await attendanceService.GetTodayAttendanceAsync(employeePublicId, cancellationToken);

        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<AttendanceDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceDto>.Ok(result.Value!));
    }

    [HttpGet("history")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<AttendanceDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<AttendanceDto>>>> GetOrganizationHistory(
        [FromQuery] DateOnly? from,
        [FromQuery] DateOnly? to,
        [FromQuery] Guid? employeePublicId,
        CancellationToken cancellationToken)
    {
        var result = await attendanceService.GetOrganizationAttendanceHistoryAsync(
            from,
            to,
            employeePublicId,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<AttendanceDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<AttendanceDto>>.Ok(result.Value!));
    }

    [HttpGet("history/{employeePublicId:guid}")] //GET /api/attendance/history/123e4567-e89b-12d3-a456-426614174000
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<AttendanceDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<AttendanceDto>>>> GetHistory(
        Guid employeePublicId,
        [FromQuery] DateOnly? from,
        [FromQuery] DateOnly? to,
        CancellationToken cancellationToken)
    {
        var result = await attendanceService.GetAttendanceHistoryAsync(
            employeePublicId,
            from,
            to,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<AttendanceDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<AttendanceDto>>.Ok(result.Value!));
    }

    [HttpGet("corrections/pending")]
    [RequirePermission("attendance:approve")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<AttendanceCorrectionDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<AttendanceCorrectionDto>>>> GetPendingCorrections(
        CancellationToken cancellationToken)
    {
        var result = await attendanceCorrectionService.GetPendingAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<AttendanceCorrectionDto>>.FromResult(result));
    }

    [HttpPost("corrections/{publicId:guid}/approve")]
    [RequirePermission("attendance:approve")]
    [ProducesResponseType(typeof(ApiResponse<AttendanceCorrectionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AttendanceCorrectionDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AttendanceCorrectionDto>>> ApproveCorrection(
        Guid publicId,
        [FromBody] AttendanceCorrectionDecisionDto? request,
        CancellationToken cancellationToken)
    {
        var reviewerUserPublicId = request?.ReviewerUserPublicId ?? currentUserService.UserId;
        if (!reviewerUserPublicId.HasValue)
        {
            return Unauthorized(ApiResponse<AttendanceCorrectionDto>.Fail("Authenticated user context is missing."));
        }

        var result = await attendanceCorrectionService.ApproveAsync(
            publicId,
            reviewerUserPublicId.Value,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<AttendanceCorrectionDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceCorrectionDto>.Ok(result.Value!));
    }

    [HttpPost("corrections/{publicId:guid}/reject")]
    [RequirePermission("attendance:approve")]
    [ProducesResponseType(typeof(ApiResponse<AttendanceCorrectionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AttendanceCorrectionDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AttendanceCorrectionDto>>> RejectCorrection(
        Guid publicId,
        [FromBody] AttendanceCorrectionDecisionDto request,
        CancellationToken cancellationToken)
    {
        var reviewerUserPublicId = request.ReviewerUserPublicId ?? currentUserService.UserId;
        if (!reviewerUserPublicId.HasValue)
        {
            return Unauthorized(ApiResponse<AttendanceCorrectionDto>.Fail("Authenticated user context is missing."));
        }

        var result = await attendanceCorrectionService.RejectAsync(
            publicId,
            reviewerUserPublicId.Value,
            request.ReviewComments ?? string.Empty,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<AttendanceCorrectionDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<AttendanceCorrectionDto>.Ok(result.Value!));
    }
}
