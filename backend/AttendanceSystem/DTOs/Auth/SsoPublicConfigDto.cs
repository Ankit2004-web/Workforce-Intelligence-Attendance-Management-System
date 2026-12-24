namespace AttendanceSystem.DTOs.Auth;

public sealed class SsoPublicConfigDto
{
    public bool Enabled { get; set; }

    public string? TenantId { get; set; }

    public string? ClientId { get; set; }

    public string? RedirectUri { get; set; }

    public bool MicrosoftEnabled { get; set; }

    public string? MicrosoftClientId { get; set; }

    public string? MicrosoftTenantId { get; set; }

    public string? MicrosoftRedirectUri { get; set; }

    public bool GoogleEnabled { get; set; }

    public string? GoogleClientId { get; set; }

    public string? GoogleRedirectUri { get; set; }
}
