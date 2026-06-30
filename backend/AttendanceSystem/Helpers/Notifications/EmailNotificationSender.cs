using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AttendanceSystem.Helpers.Notifications;

public class EmailNotificationSender(
    IOptions<NotificationSettings> options,
    ILogger<EmailNotificationSender> logger) : IEmailNotificationSender
{
    public async Task<NotificationDispatchResult> SendAsync(
        string toEmail,
        string subject,
        string htmlBody,
        CancellationToken cancellationToken = default)
    {
        var settings = options.Value.Email;

        if (!settings.Enabled)
        {
            return NotificationDispatchResult.Fail("Email", "Email notifications are disabled.");
        }

        if (string.IsNullOrWhiteSpace(toEmail))
        {
            return NotificationDispatchResult.Fail("Email", "Recipient email is missing.");
        }

        if (string.IsNullOrWhiteSpace(settings.Username) || string.IsNullOrWhiteSpace(settings.Password))
        {
            logger.LogInformation(
                "Email simulated to {Recipient} | Subject: {Subject}",
                toEmail,
                subject);
            return NotificationDispatchResult.Ok(
                "Email",
                $"Simulated Outlook/Gmail delivery to {toEmail}. Configure Notifications:Email in appsettings for live SMTP.");
        }

        try
        {
            using var client = new SmtpClient(settings.SmtpHost, settings.SmtpPort)
            {
                EnableSsl = settings.UseSsl,
                Credentials = new NetworkCredential(settings.Username, settings.Password),
            };

            using var message = new MailMessage
            {
                From = new MailAddress(settings.FromAddress, settings.FromDisplayName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true,
            };
            message.To.Add(toEmail);

            await client.SendMailAsync(message, cancellationToken);

            logger.LogInformation("Leave email sent to {Recipient}", toEmail);
            return NotificationDispatchResult.Ok("Email", $"Sent to {toEmail} via {settings.SmtpHost}.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send email to {Recipient}", toEmail);
            return NotificationDispatchResult.Fail("Email", ex.Message);
        }
    }
}
