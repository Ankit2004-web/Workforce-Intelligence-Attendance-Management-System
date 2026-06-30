using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Leave;

namespace AttendanceSystem.Services.Interfaces;

public interface ILeaveService
{
    Task<Result<LeaveRequestDto>> CreateLeaveRequestAsync(
        CreateLeaveRequestDto request,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<LeaveRequestDto>>> GetLeaveRequestsAsync(
        Guid employeePublicId,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<LeaveBalanceDto>>> GetLeaveBalanceAsync(
        Guid employeePublicId,
        int? balanceYear,
        CancellationToken cancellationToken = default);

    Task<Result<LeaveRequestDto>> ApproveLeaveAsync(
        Guid leaveRequestPublicId,
        Guid approverUserPublicId,
        CancellationToken cancellationToken = default);

    Task<Result<LeaveRequestDto>> RejectLeaveAsync(
        Guid leaveRequestPublicId,
        Guid approverUserPublicId,
        string rejectionReason,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<LeaveRequestDto>>> GetPendingLeaveRequestsAsync(
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<LeaveRequestDto>>> GetAllLeaveRequestsAsync(
        CancellationToken cancellationToken = default);
}
