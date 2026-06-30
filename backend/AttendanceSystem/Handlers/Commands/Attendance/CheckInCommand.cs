using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Attendance;

public sealed class CheckInCommand : ICommand<AttendanceDto>, ITransactionalRequest
{
    public CheckInDto Request { get; init; } = new();
}

public sealed class CheckInCommandHandler(IAttendanceService attendanceService)
    : IRequestHandler<CheckInCommand, Result<AttendanceDto>>
{
    public Task<Result<AttendanceDto>> Handle(CheckInCommand request, CancellationToken cancellationToken)
    {
        return attendanceService.CheckInAsync(request.Request, cancellationToken);
    }
}

public sealed class CheckOutCommand : ICommand<AttendanceDto>, ITransactionalRequest
{
    public CheckOutDto Request { get; init; } = new();
}

public sealed class CheckOutCommandHandler(IAttendanceService attendanceService)
    : IRequestHandler<CheckOutCommand, Result<AttendanceDto>>
{
    public Task<Result<AttendanceDto>> Handle(CheckOutCommand request, CancellationToken cancellationToken)
    {
        return attendanceService.CheckOutAsync(request.Request, cancellationToken);
    }
}
