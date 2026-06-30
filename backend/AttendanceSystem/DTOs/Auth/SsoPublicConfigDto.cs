namespace AttendanceSystem.DTOs.Auth;

public sealed class SsoPublicConfigDto
{
    public bool Enabled { get; set; }

    public string? TenantId { get; set; }

    public string? ClientId { get; set; }

    public string? RedirectUri { get; set; }
}
