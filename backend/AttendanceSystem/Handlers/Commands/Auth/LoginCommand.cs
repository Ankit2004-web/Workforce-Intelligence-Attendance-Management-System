using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Auth;

public sealed class LoginCommand : ICommand<LoginResponseDto>, ITransactionalRequest
{
    public LoginRequestDto Request { get; init; } = new();
}

public sealed class LoginCommandHandler(IAuthService authService)
    : IRequestHandler<LoginCommand, Result<LoginResponseDto>>
{
    public Task<Result<LoginResponseDto>> Handle(
        LoginCommand request,
        CancellationToken cancellationToken)
    {
        return authService.LoginAsync(request.Request, cancellationToken);
    }
}
