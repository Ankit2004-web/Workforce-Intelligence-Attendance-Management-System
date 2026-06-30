using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Roles;

namespace AttendanceSystem.Services.Interfaces;

public interface IRoleService
{
    Task<Result<IReadOnlyList<RoleDto>>> GetRolesAsync(CancellationToken cancellationToken = default);

    Task<Result<RoleDto>> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<RolePermissionDto>>> GetRolePermissionsAsync(
        Guid rolePublicId,
        CancellationToken cancellationToken = default);

    Task<Result<RoleDto>> CreateRoleAsync(
        CreateRoleDto request,
        CancellationToken cancellationToken = default);

    Task<Result<RoleDto>> UpdateRoleAsync(
        Guid publicId,
        UpdateRoleDto request,
        CancellationToken cancellationToken = default);
}
