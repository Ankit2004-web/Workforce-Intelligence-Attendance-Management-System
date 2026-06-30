using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Users;

namespace AttendanceSystem.Services.Interfaces;

public interface IUserService
{
    Task<Result<PaginatedResult<UserDto>>> GetUsersAsync(
        int pageNumber,
        int pageSize,
        string? search = null,
        CancellationToken cancellationToken = default);

    Task<Result<UserDto>> GetUserByIdAsync(
        Guid publicId,
        CancellationToken cancellationToken = default);

    Task<Result<UserDto>> UpdateStatusAsync(
        Guid publicId,
        string status,
        CancellationToken cancellationToken = default);

    Task<Result<UserDto>> CreateUserAsync(
        CreateUserDto request,
        CancellationToken cancellationToken = default);

    Task<Result<UserDto>> UpdateUserAsync(
        Guid publicId,
        UpdateUserDto request,
        CancellationToken cancellationToken = default);
}
