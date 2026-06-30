using AttendanceSystem.DTOs.Permissions;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class PermissionService(
    IPermissionRepository permissionRepository,
    IRoleRepository roleRepository,
    IRepository<RolePermission> rolePermissionRepository,
    IUnitOfWork unitOfWork,
    ILogger<PermissionService> logger) : IPermissionService
{
    public async Task<Result<PermissionMatrixDto>> GetMatrixAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var permissions = await permissionRepository.GetAllWithDetailsAsync(cancellationToken);
            var roles = await roleRepository.Query()
                .Where(r => r.IsActive)
                .OrderBy(r => r.RoleName)
                .ToListAsync(cancellationToken);

            var rolePermissions = await rolePermissionRepository.Query()
                .Where(rp => roles.Select(r => r.Id).Contains(rp.RoleId))
                .ToListAsync(cancellationToken);

            var matrixEntries = new List<PermissionMatrixEntryDto>(permissions.Count * Math.Max(1, roles.Count));
            foreach (var role in roles)
            {
                foreach (var permission in permissions)
                {
                    var row = rolePermissions.FirstOrDefault(rp =>
                        rp.RoleId == role.Id && rp.PermissionId == permission.Id);

                    matrixEntries.Add(new PermissionMatrixEntryDto
                    {
                        PermissionPublicId = permission.Id,
                        ModuleCode = permission.Module.ModuleCode,
                        ModuleName = permission.Module.ModuleName,
                        ActionCode = permission.PermissionAction.ActionCode,
                        ActionName = permission.PermissionAction.ActionName,
                        RolePublicId = role.PublicId,
                        IsGranted = row?.IsGranted ?? false
                    });
                }
            }

            var result = new PermissionMatrixDto
            {
                Modules = permissions.Select(p => p.Module.ModuleName).Distinct().Order().ToList(),
                Actions = permissions.Select(p => p.PermissionAction.ActionName).Distinct().Order().ToList(),
                Roles = roles.Select(r => new PermissionMatrixRoleDto
                {
                    PublicId = r.PublicId,
                    RoleCode = r.RoleCode,
                    RoleName = r.RoleName
                }).ToList(),
                Entries = matrixEntries
            };

            return Result<PermissionMatrixDto>.Success(result);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load permission matrix");
            return Result<PermissionMatrixDto>.Failure("Unable to retrieve permission matrix.");
        }
    }

    public async Task<Result> UpdateMatrixAsync(
        UpdatePermissionMatrixDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var applied = await ApplyMatrixChangeAsync(request, cancellationToken);
            if (!applied.IsSuccess)
            {
                return applied;
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update permission matrix");
            return Result.Failure("Unable to update permission matrix.");
        }
    }

    public async Task<Result> BatchUpdateMatrixAsync(
        BatchUpdatePermissionMatrixDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.Changes.Count == 0)
        {
            return Result.Failure("No permission changes provided.");
        }

        try
        {
            foreach (var change in request.Changes)
            {
                var applied = await ApplyMatrixChangeAsync(change, cancellationToken);
                if (!applied.IsSuccess)
                {
                    return applied;
                }
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Batch updated {Count} permission matrix entries", request.Changes.Count);
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to batch update permission matrix");
            return Result.Failure("Unable to update permission matrix.");
        }
    }

    private async Task<Result> ApplyMatrixChangeAsync(
        UpdatePermissionMatrixDto request,
        CancellationToken cancellationToken)
    {
        var role = await roleRepository.GetByPublicIdAsync(request.RolePublicId, cancellationToken);
        if (role is null)
        {
            return Result.Failure("Role not found.");
        }

        var permission = await permissionRepository.GetByIdAsync(request.PermissionPublicId, cancellationToken);
        if (permission is null)
        {
            return Result.Failure("Permission not found.");
        }

        var rolePermission = await rolePermissionRepository.Query()
            .FirstOrDefaultAsync(
                rp => rp.RoleId == role.Id && rp.PermissionId == permission.Id,
                cancellationToken);

        if (rolePermission is null)
        {
            rolePermission = new RolePermission
            {
                RoleId = role.Id,
                PermissionId = permission.Id,
                IsGranted = request.IsGranted,
                CreatedAt = DateTime.UtcNow
            };

            await rolePermissionRepository.AddAsync(rolePermission, cancellationToken);
        }
        else
        {
            rolePermission.IsGranted = request.IsGranted;
            rolePermissionRepository.Update(rolePermission);
        }

        return Result.Success();
    }
}
