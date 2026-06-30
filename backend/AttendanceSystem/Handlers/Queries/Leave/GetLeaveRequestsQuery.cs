using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Leave;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Leave;

public sealed class GetLeaveRequestsQuery : IQuery<IReadOnlyList<LeaveRequestDto>>
{
    public Guid EmployeePublicId { get; init; }
}

public sealed class GetLeaveRequestsQueryHandler(ILeaveService leaveService)
    : IRequestHandler<GetLeaveRequestsQuery, Result<IReadOnlyList<LeaveRequestDto>>>
{
    public Task<Result<IReadOnlyList<LeaveRequestDto>>> Handle(
        GetLeaveRequestsQuery request,
        CancellationToken cancellationToken)
    {
        return leaveService.GetLeaveRequestsAsync(request.EmployeePublicId, cancellationToken);
    }
}
