using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Auth;

public sealed class RefreshTokenCommand : ICommand<LoginResponseDto>, ITransactionalRequest
{
    public RefreshTokenDto Request { get; init; } = new();
}

public sealed class RefreshTokenCommandHandler(IAuthService authService)
    : IRequestHandler<RefreshTokenCommand, Result<LoginResponseDto>>
{
    public Task<Result<LoginResponseDto>> Handle(
        RefreshTokenCommand request,
        CancellationToken cancellationToken)
    {
        return authService.RefreshTokenAsync(request.Request, cancellationToken);
    }
}
