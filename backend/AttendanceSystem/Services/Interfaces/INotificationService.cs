using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Notifications;

namespace AttendanceSystem.Services.Interfaces;

public interface INotificationService
{
    Task<Result<IReadOnlyList<NotificationDto>>> GetNotificationsAsync(
        Guid userPublicId,
        string? status,
        IReadOnlyList<string>? roles = null,
        CancellationToken cancellationToken = default);

    Task<Result> MarkAsReadAsync(
        Guid notificationPublicId,
        CancellationToken cancellationToken = default);

    Task<Result> MarkAllAsReadAsync(
        Guid userPublicId,
        CancellationToken cancellationToken = default);

    Task<Result> ArchiveAsync(
        Guid notificationPublicId,
        CancellationToken cancellationToken = default);

    Task<Result<NotificationPreferencesDto>> GetPreferencesAsync(
        Guid userPublicId,
        CancellationToken cancellationToken = default);

    Task<Result<NotificationPreferencesDto>> UpdatePreferencesAsync(
        Guid userPublicId,
        UpdateNotificationPreferencesDto request,
        CancellationToken cancellationToken = default);
}
