using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Auth;

public sealed class GetCurrentUserQuery : IQuery<CurrentUserDto>;

public sealed class GetCurrentUserQueryHandler(IAuthService authService)
    : IRequestHandler<GetCurrentUserQuery, Result<CurrentUserDto>>
{
    public Task<Result<CurrentUserDto>> Handle(
        GetCurrentUserQuery request,
        CancellationToken cancellationToken)
    {
        _ = request;//I received request but I am not using it
        return authService.GetCurrentUserAsync(cancellationToken);//Fetch the current user's profile.
    }
}
