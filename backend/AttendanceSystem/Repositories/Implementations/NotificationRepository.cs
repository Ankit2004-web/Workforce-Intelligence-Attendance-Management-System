using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class NotificationRepository(ApplicationDbContext context)
    : Repository<Notification>(context), INotificationRepository
{
    public async Task<Notification?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(n => n.PublicId == publicId, cancellationToken);
    }

    public async Task<IReadOnlyList<Notification>> GetByRecipientAsync(
        long recipientUserId,
        NotificationDeliveryStatus? status = null,
        CancellationToken cancellationToken = default)
    {
        var query = Query()
            .Include(n => n.NotificationType)
            .Where(n => n.RecipientUserId == recipientUserId);

        if (status.HasValue)
        {
            query = query.Where(n => n.Status == status.Value);
        }

        return await query
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
    }
}
