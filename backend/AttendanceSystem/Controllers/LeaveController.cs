using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Leave;
using AttendanceSystem.DTOs.LeavePolicies;
using AttendanceSystem.Handlers.Commands.Leave;
using AttendanceSystem.Handlers.Queries.Leave;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Authorization;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Authorize]
public sealed class LeaveController(
    IMediator mediator,
    ILeaveService leaveService,
    ILeavePolicyService leavePolicyService) : ControllerBase
{
    [HttpPost("api/leave/requests")]
    [ProducesResponseType(typeof(ApiResponse<LeaveRequestDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<LeaveRequestDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LeaveRequestDto>>> CreateLeaveRequest(
        [FromBody] CreateLeaveRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new CreateLeaveRequestCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<LeaveRequestDto>.Fail(result.Error!));
        }

        return CreatedAtAction(
            nameof(GetLeaveRequests),
            new { employeePublicId = request.EmployeePublicId },
            ApiResponse<LeaveRequestDto>.Ok(result.Value!));
    }

    [HttpGet("api/leave/requests/all")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LeaveRequestDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LeaveRequestDto>>>> GetAllLeaveRequests(
        CancellationToken cancellationToken)
    {
        var result = await leaveService.GetAllLeaveRequestsAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<LeaveRequestDto>>.FromResult(result));
    }

    [HttpGet("api/leave/requests/{employeePublicId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LeaveRequestDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LeaveRequestDto>>>> GetLeaveRequests(
        Guid employeePublicId,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(
            new GetLeaveRequestsQuery { EmployeePublicId = employeePublicId },
            cancellationToken);

        return Ok(ApiResponse<IReadOnlyList<LeaveRequestDto>>.FromResult(result));
    }

    [HttpGet("api/leave/requests/pending")]
    [RequirePermission("leave:approve")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LeaveRequestDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LeaveRequestDto>>>> GetPendingLeaveRequests(
        CancellationToken cancellationToken)
    {
        var result = await leaveService.GetPendingLeaveRequestsAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<LeaveRequestDto>>.FromResult(result));
    }

    [HttpGet("api/leave/balance/{employeePublicId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LeaveBalanceDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LeaveBalanceDto>>>> GetLeaveBalance(
        Guid employeePublicId,
        [FromQuery] int? year,
        CancellationToken cancellationToken)
    {
        var result = await leaveService.GetLeaveBalanceAsync(employeePublicId, year, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<IReadOnlyList<LeaveBalanceDto>>.Fail(result.Error!));
        }

        return Ok(ApiResponse<IReadOnlyList<LeaveBalanceDto>>.Ok(result.Value!));
    }

    [HttpPost("api/leave/requests/{leaveRequestPublicId:guid}/approve")]
    [RequirePermission("leave:approve")]
    [ProducesResponseType(typeof(ApiResponse<LeaveRequestDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LeaveRequestDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LeaveRequestDto>>> ApproveLeave(
        Guid leaveRequestPublicId,
        [FromBody] LeaveApprovalDto request,
        CancellationToken cancellationToken)
    {
        var result = await leaveService.ApproveLeaveAsync(
            leaveRequestPublicId,
            request.ApproverUserPublicId,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<LeaveRequestDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LeaveRequestDto>.Ok(result.Value!));
    }

    [HttpPost("api/leave/requests/{leaveRequestPublicId:guid}/reject")]
    [RequirePermission("leave:approve")]
    [ProducesResponseType(typeof(ApiResponse<LeaveRequestDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LeaveRequestDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LeaveRequestDto>>> RejectLeave(
        Guid leaveRequestPublicId,
        [FromBody] LeaveRejectionDto request,
        CancellationToken cancellationToken)
    {
        var result = await leaveService.RejectLeaveAsync(
            leaveRequestPublicId,
            request.ApproverUserPublicId,
            request.RejectionReason,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<LeaveRequestDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LeaveRequestDto>.Ok(result.Value!));
    }

    [HttpGet("api/leave-policies/published")]
    [ProducesResponseType(typeof(ApiResponse<LeavePolicyDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<LeavePolicyDto>>> GetPublishedPolicy(
        CancellationToken cancellationToken)
    {
        var result = await leavePolicyService.GetPublishedPolicyAsync(cancellationToken);

        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<LeavePolicyDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LeavePolicyDto>.Ok(result.Value!));
    }

    [HttpPut("api/leave-policies/published/rules")]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<LeavePolicyDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LeavePolicyDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LeavePolicyDto>>> UpdatePolicyRules(
        [FromBody] UpdateLeavePolicyRulesDto request,
        CancellationToken cancellationToken)
    {
        var result = await leavePolicyService.UpdatePolicyRulesAsync(request, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<LeavePolicyDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LeavePolicyDto>.Ok(result.Value!));
    }

    [HttpPut("api/leave-policies/published")]
    [Authorize(Roles = "Admin,HR")]
    [ProducesResponseType(typeof(ApiResponse<LeavePolicyDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LeavePolicyDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LeavePolicyDto>>> UpdatePublishedPolicy(
        [FromBody] UpdatePublishedLeavePolicyDto request,
        CancellationToken cancellationToken)
    {
        var result = await leavePolicyService.UpdatePublishedPolicyAsync(request, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<LeavePolicyDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LeavePolicyDto>.Ok(result.Value!));
    }
}
