using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class AuditLogRepository(ApplicationDbContext context)
    : Repository<AuditLog>(context), IAuditLogRepository
{
    public async Task<IReadOnlyList<AuditLog>> GetByEntityAsync(
        string entityType,
        long entityId,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Where(a => a.EntityType == entityType && a.EntityId == entityId)
            .OrderByDescending(a => a.EventTime)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<AuditLog>> GetByUserAsync(
        long userId,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.EventTime)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<AuditLog>> GetRecentAsync(
        int limit,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(a => a.User)
            .OrderByDescending(a => a.EventTime)
            .Take(limit)
            .ToListAsync(cancellationToken);
    }
}
