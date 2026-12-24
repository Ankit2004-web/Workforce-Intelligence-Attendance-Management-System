namespace AttendanceSystem.Helpers.Identity.Models;

public sealed class GoogleSsoSettings
{
    public const string SectionName = "Google";

    public string ClientId { get; set; } = string.Empty;

    public string ClientSecret { get; set; } = string.Empty;
}
