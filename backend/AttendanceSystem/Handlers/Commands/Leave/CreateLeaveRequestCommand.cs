using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Leave;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Leave;

public sealed class CreateLeaveRequestCommand : ICommand<LeaveRequestDto>, ITransactionalRequest
{
    public CreateLeaveRequestDto Request { get; init; } = new();
}

public sealed class CreateLeaveRequestCommandHandler(ILeaveService leaveService)
    : IRequestHandler<CreateLeaveRequestCommand, Result<LeaveRequestDto>>
{
    public Task<Result<LeaveRequestDto>> Handle(
        CreateLeaveRequestCommand request,
        CancellationToken cancellationToken)
    {
        return leaveService.CreateLeaveRequestAsync(request.Request, cancellationToken);
    }
}
