using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Users;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Users;

public sealed class GetUsersQuery : IQuery<PaginatedResult<UserDto>>
{
    public int PageNumber { get; init; } = 1;

    public int PageSize { get; init; } = 10;

    public string? Search { get; init; }
}

public sealed class GetUsersQueryHandler(IUserService userService)
    : IRequestHandler<GetUsersQuery, Result<PaginatedResult<UserDto>>>
{
    public Task<Result<PaginatedResult<UserDto>>> Handle(
        GetUsersQuery request,
        CancellationToken cancellationToken)
    {
        return userService.GetUsersAsync(
            request.PageNumber,
            request.PageSize,
            request.Search,
            cancellationToken);
    }
}

public sealed class GetUserByIdQuery : IQuery<UserDto>
{
    public Guid PublicId { get; init; }
}

public sealed class GetUserByIdQueryHandler(IUserService userService)
    : IRequestHandler<GetUserByIdQuery, Result<UserDto>>
{
    public Task<Result<UserDto>> Handle(
        GetUserByIdQuery request,
        CancellationToken cancellationToken)
    {
        return userService.GetUserByIdAsync(request.PublicId, cancellationToken);
    }
}
