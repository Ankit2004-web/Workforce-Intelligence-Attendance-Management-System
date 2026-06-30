using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Notifications;

public sealed class MarkNotificationReadCommand : ICommand<bool>, ITransactionalRequest
{
    public Guid NotificationPublicId { get; init; }
}

public sealed class MarkNotificationReadCommandHandler(INotificationService notificationService)
    : IRequestHandler<MarkNotificationReadCommand, Result<bool>>
{
    public async Task<Result<bool>> Handle(
        MarkNotificationReadCommand request,
        CancellationToken cancellationToken)
    {
        var result = await notificationService.MarkAsReadAsync(
            request.NotificationPublicId,
            cancellationToken);

        return result.IsSuccess
            ? Result<bool>.Success(true)
            : Result<bool>.Failure(result.Error!);
    }
}
