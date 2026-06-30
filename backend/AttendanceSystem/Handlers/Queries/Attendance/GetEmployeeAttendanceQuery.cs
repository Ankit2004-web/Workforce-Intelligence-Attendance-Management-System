using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Attendance;

public sealed class GetEmployeeAttendanceQuery : IQuery<IReadOnlyList<AttendanceDto>>
{
    public Guid EmployeePublicId { get; init; }

    public DateOnly? From { get; init; }

    public DateOnly? To { get; init; }
}

public sealed class GetEmployeeAttendanceQueryHandler(IAttendanceService attendanceService)
    : IRequestHandler<GetEmployeeAttendanceQuery, Result<IReadOnlyList<AttendanceDto>>>
{
    public Task<Result<IReadOnlyList<AttendanceDto>>> Handle(
        GetEmployeeAttendanceQuery request,
        CancellationToken cancellationToken)
    {
        return attendanceService.GetAttendanceHistoryAsync(
            request.EmployeePublicId,
            request.From,
            request.To,
            cancellationToken);
    }
}
