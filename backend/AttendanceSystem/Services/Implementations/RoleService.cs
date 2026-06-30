using AttendanceSystem.Models.Entities;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Roles;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class RoleService(
    IRoleRepository roleRepository,
    IUnitOfWork unitOfWork,
    ILogger<RoleService> logger) : IRoleService
{
    public async Task<Result<IReadOnlyList<RoleDto>>> GetRolesAsync(
        CancellationToken cancellationToken = default)
    {
        try
        {
            var roles = await roleRepository.Query()
                .Include(r => r.UserRoles)
                .Where(r => r.IsActive)
                .OrderBy(r => r.RoleName)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<RoleDto>>.Success(roles.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve Newmark roles");
            return Result<IReadOnlyList<RoleDto>>.Failure("Unable to retrieve roles.");
        }
    }

    public async Task<Result<RoleDto>> GetByPublicIdAsync(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var role = await roleRepository.Query()
                .Include(r => r.UserRoles)
                .FirstOrDefaultAsync(r => r.PublicId == publicId, cancellationToken);

            if (role is null)
            {
                return Result<RoleDto>.Failure(
                    "Role not found. Example: MANAGER, HR_MANAGER for Newmark India.");
            }

            return Result<RoleDto>.Success(DtoMappers.ToDto(role));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve role {PublicId}", publicId);
            return Result<RoleDto>.Failure("Unable to retrieve role details.");
        }
    }

    public async Task<Result<IReadOnlyList<RolePermissionDto>>> GetRolePermissionsAsync(
        Guid rolePublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var role = await roleRepository.Query()
                .Include(r => r.RolePermissions)
                    .ThenInclude(rp => rp.Permission)
                        .ThenInclude(p => p.Module)
                .Include(r => r.RolePermissions)
                    .ThenInclude(rp => rp.Permission)
                        .ThenInclude(p => p.PermissionAction)
                .FirstOrDefaultAsync(r => r.PublicId == rolePublicId, cancellationToken);

            if (role is null)
            {
                return Result<IReadOnlyList<RolePermissionDto>>.Failure("Role not found.");
            }

            var permissions = role.RolePermissions
                .Where(rp => rp.IsGranted)
                .Select(rp => DtoMappers.ToPermissionDto(rp.Permission, rp.IsGranted))
                .OrderBy(p => p.ModuleName)
                .ThenBy(p => p.ActionName)
                .ToList();

            return Result<IReadOnlyList<RolePermissionDto>>.Success(permissions);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve permissions for role {RolePublicId}", rolePublicId);
            return Result<IReadOnlyList<RolePermissionDto>>.Failure("Unable to retrieve role permissions.");
        }
    }

    public async Task<Result<RoleDto>> CreateRoleAsync(
        CreateRoleDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RoleCode) || string.IsNullOrWhiteSpace(request.RoleName))
        {
            return Result<RoleDto>.Failure("Role code and name are required.");
        }

        try
        {
            var roleCode = request.RoleCode.Trim().ToLowerInvariant();
            var exists = await roleRepository.Query()
                .AnyAsync(r => r.RoleCode == roleCode, cancellationToken);
            if (exists)
            {
                return Result<RoleDto>.Failure("A role with this code already exists.");
            }

            var role = new Role
            {
                PublicId = Guid.NewGuid(),
                RoleCode = roleCode,
                RoleName = request.RoleName.Trim(),
                Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
                IsSystemRole = false,
                IsActive = true,
            };

            await roleRepository.AddAsync(role, cancellationToken);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            logger.LogInformation("Created role {RoleCode}", role.RoleCode);
            return Result<RoleDto>.Success(DtoMappers.ToDto(role));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create role {RoleCode}", request.RoleCode);
            return Result<RoleDto>.Failure("Unable to create role.");
        }
    }

    public async Task<Result<RoleDto>> UpdateRoleAsync(
        Guid publicId,
        UpdateRoleDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RoleName))
        {
            return Result<RoleDto>.Failure("Role name is required.");
        }

        try
        {
            var role = await roleRepository.Query()
                .Include(r => r.UserRoles)
                .FirstOrDefaultAsync(r => r.PublicId == publicId, cancellationToken);

            if (role is null)
            {
                return Result<RoleDto>.Failure("Role not found.");
            }

            role.RoleName = request.RoleName.Trim();
            role.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();

            roleRepository.Update(role);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Result<RoleDto>.Success(DtoMappers.ToDto(role));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update role {PublicId}", publicId);
            return Result<RoleDto>.Failure("Unable to update role.");
        }
    }
}
