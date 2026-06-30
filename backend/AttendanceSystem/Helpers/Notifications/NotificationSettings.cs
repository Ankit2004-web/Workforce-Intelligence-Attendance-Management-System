namespace AttendanceSystem.Helpers.Notifications;

public class NotificationSettings
{
    public const string SectionName = "Notifications";

    public EmailSettings Email { get; set; } = new();

    public TeamsSettings Teams { get; set; } = new();

    public string AppBaseUrl { get; set; } = "http://localhost:5173";
}

public class EmailSettings
{
    public bool Enabled { get; set; } = true;

    public string Provider { get; set; } = "SMTP";

    public string FromAddress { get; set; } = "workforce@nmrk.com";

    public string FromDisplayName { get; set; } = "WFIMS Leave Alerts";

    public string SmtpHost { get; set; } = "smtp.office365.com";

    public int SmtpPort { get; set; } = 587;

    public bool UseSsl { get; set; } = true;

    public string? Username { get; set; }

    public string? Password { get; set; }
}

public class TeamsSettings
{
    public bool Enabled { get; set; } = true;

    public string? WebhookUrl { get; set; }

    public string DefaultChannel { get; set; } = "#workforce-alerts";
}
