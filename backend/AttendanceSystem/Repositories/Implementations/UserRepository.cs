using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class UserRepository(ApplicationDbContext context)
    : Repository<User>(context), IUserRepository
{
    public async Task<User?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(u => u.PublicId == publicId, cancellationToken);
    }

    public async Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim();
        return await Query()
            .FirstOrDefaultAsync(
                u => u.Email.ToLower() == normalized.ToLower(),
                cancellationToken);
    }

    public async Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(u => u.Username == username, cancellationToken);
    }

    public async Task<User?> GetWithRolesAsync(long id, CancellationToken cancellationToken = default)
    {
        return await BuildLoginQuery()
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
    }

    public async Task<User?> GetForLoginAsync(string identifier, CancellationToken cancellationToken = default)
    {
        var trimmed = identifier.Trim();
        var user = await BuildLoginQuery()
            .FirstOrDefaultAsync(u => u.Username == trimmed, cancellationToken);

        if (user is not null || !trimmed.Contains('@', StringComparison.Ordinal))
        {
            return user;
        }

        var normalizedEmail = trimmed.ToLowerInvariant();
        return await BuildLoginQuery()
            .FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail, cancellationToken);
    }

    private IQueryable<User> BuildLoginQuery()
    {
        return Query()
            .Include(u => u.Employee)
                .ThenInclude(e => e!.Department)
            .Include(u => u.Employee)
                .ThenInclude(e => e!.Location)
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                            .ThenInclude(p => p.Module)
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                            .ThenInclude(p => p.PermissionAction)
            .AsSplitQuery();
    }
}
