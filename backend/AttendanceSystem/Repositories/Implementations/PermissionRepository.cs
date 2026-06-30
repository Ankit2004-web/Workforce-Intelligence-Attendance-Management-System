using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class PermissionRepository(ApplicationDbContext context)
    : Repository<Permission>(context), IPermissionRepository
{
    public async Task<IReadOnlyList<Permission>> GetAllWithDetailsAsync(CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(p => p.Module)
            .Include(p => p.PermissionAction)
            .OrderBy(p => p.Module!.DisplayOrder)
            .ThenBy(p => p.PermissionAction!.ActionCode)
            .ToListAsync(cancellationToken);
    }
}
