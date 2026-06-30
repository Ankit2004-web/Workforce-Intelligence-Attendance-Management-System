using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class RoleRepository(ApplicationDbContext context)
    : Repository<Role>(context), IRoleRepository
{
    public async Task<Role?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(r => r.PublicId == publicId, cancellationToken);
    }

    public async Task<Role?> GetByCodeAsync(string roleCode, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(r => r.RoleCode == roleCode, cancellationToken);
    }

    public async Task<Role?> GetWithPermissionsAsync(long id, CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(r => r.RolePermissions)
                .ThenInclude(rp => rp.Permission)
                    .ThenInclude(p => p.Module)
            .Include(r => r.RolePermissions)
                .ThenInclude(rp => rp.Permission)
                    .ThenInclude(p => p.PermissionAction)
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
    }
}
