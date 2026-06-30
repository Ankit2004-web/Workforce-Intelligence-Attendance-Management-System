namespace AttendanceSystem.Helpers.Notifications;

public interface IEmailNotificationSender
{
    Task<NotificationDispatchResult> SendAsync(
        string toEmail,
        string subject,
        string htmlBody,
        CancellationToken cancellationToken = default);
}

public interface ITeamsNotificationSender
{
    Task<NotificationDispatchResult> SendAsync(
        string title,
        string message,
        string? actionUrl,
        CancellationToken cancellationToken = default);
}

public sealed class NotificationDispatchResult
{
    public bool Success { get; init; }

    public string Channel { get; init; } = string.Empty;

    public string Detail { get; init; } = string.Empty;

    public static NotificationDispatchResult Ok(string channel, string detail) =>
        new() { Success = true, Channel = channel, Detail = detail };

    public static NotificationDispatchResult Fail(string channel, string detail) =>
        new() { Success = false, Channel = channel, Detail = detail };
}
