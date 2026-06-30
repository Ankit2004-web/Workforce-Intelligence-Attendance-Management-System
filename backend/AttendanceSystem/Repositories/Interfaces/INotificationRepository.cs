using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Repositories.Interfaces;

public interface INotificationRepository : IRepository<Notification>
{
    Task<Notification?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Notification>> GetByRecipientAsync(
        long recipientUserId,
        NotificationDeliveryStatus? status = null,
        CancellationToken cancellationToken = default);
}
