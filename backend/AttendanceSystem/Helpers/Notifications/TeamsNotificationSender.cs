using System.Net.Http.Json;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AttendanceSystem.Helpers.Notifications;

public class TeamsNotificationSender(
    IHttpClientFactory httpClientFactory,
    IOptions<NotificationSettings> options,
    ILogger<TeamsNotificationSender> logger) : ITeamsNotificationSender
{
    public async Task<NotificationDispatchResult> SendAsync(
        string title,
        string message,
        string? actionUrl,
        CancellationToken cancellationToken = default)
    {
        var settings = options.Value.Teams;

        if (!settings.Enabled)
        {
            return NotificationDispatchResult.Fail("Teams", "Teams notifications are disabled.");
        }

        if (string.IsNullOrWhiteSpace(settings.WebhookUrl))
        {
            logger.LogInformation(
                "Teams message simulated | Title: {Title} | Message: {Message}",
                title,
                message);
            return NotificationDispatchResult.Ok(
                "Teams",
                $"Simulated Teams post to {settings.DefaultChannel}. Configure Notifications:Teams:WebhookUrl for live delivery.");
        }

        try
        {
            var payload = BuildMessageCard(title, message, actionUrl);
            var client = httpClientFactory.CreateClient();
            var response = await client.PostAsJsonAsync(settings.WebhookUrl, payload, cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync(cancellationToken);
                return NotificationDispatchResult.Fail("Teams", $"Webhook returned {(int)response.StatusCode}: {body}");
            }

            logger.LogInformation("Teams notification posted: {Title}", title);
            return NotificationDispatchResult.Ok("Teams", $"Posted to Microsoft Teams ({settings.DefaultChannel}).");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to post Teams notification");
            return NotificationDispatchResult.Fail("Teams", ex.Message);
        }
    }

    private static object BuildMessageCard(string title, string message, string? actionUrl)
    {
        var actions = new List<object>();
        if (!string.IsNullOrWhiteSpace(actionUrl))
        {
            actions.Add(new
            {
                type = "Action.OpenUrl",
                title = "Review in WFIMS",
                url = actionUrl,
            });
        }

        return new
        {
            type = "message",
            attachments = new[]
            {
                new
                {
                    contentType = "application/vnd.microsoft.card.adaptive",
                    content = new
                    {
                        type = "AdaptiveCard",
                        version = "1.4",
                        body = new object[]
                        {
                            new { type = "TextBlock", text = title, weight = "Bolder", size = "Medium" },
                            new { type = "TextBlock", text = message, wrap = true },
                        },
                        actions,
                    },
                },
            },
        };
    }
}
