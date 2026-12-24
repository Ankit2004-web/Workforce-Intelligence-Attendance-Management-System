namespace AttendanceSystem.Helpers.Identity.Models;

public sealed class MicrosoftSsoSettings
{
    public const string SectionName = "Microsoft";

    public string TenantId { get; set; } = "common";

    public string ClientId { get; set; } = string.Empty;

    public string ClientSecret { get; set; } = string.Empty;
}
