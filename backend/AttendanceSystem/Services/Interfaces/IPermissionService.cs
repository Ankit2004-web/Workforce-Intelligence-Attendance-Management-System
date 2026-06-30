using AttendanceSystem.DTOs.Permissions;
using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface IPermissionService
{
    Task<Result<PermissionMatrixDto>> GetMatrixAsync(CancellationToken cancellationToken = default);

    Task<Result> UpdateMatrixAsync(UpdatePermissionMatrixDto request, CancellationToken cancellationToken = default);

    Task<Result> BatchUpdateMatrixAsync(
        BatchUpdatePermissionMatrixDto request,
        CancellationToken cancellationToken = default);
}
