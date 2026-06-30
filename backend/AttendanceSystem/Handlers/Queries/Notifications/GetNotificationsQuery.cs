using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Notifications;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Notifications;

public sealed class GetNotificationsQuery : IQuery<IReadOnlyList<NotificationDto>>
{
    public Guid UserPublicId { get; init; }

    public string? Status { get; init; }
}

public sealed class GetNotificationsQueryHandler(INotificationService notificationService)
    : IRequestHandler<GetNotificationsQuery, Result<IReadOnlyList<NotificationDto>>>
{
    public Task<Result<IReadOnlyList<NotificationDto>>> Handle(
        GetNotificationsQuery request,
        CancellationToken cancellationToken)
    {
        return notificationService.GetNotificationsAsync(
            request.UserPublicId,
            request.Status,
            null,
            cancellationToken);
    }
}
