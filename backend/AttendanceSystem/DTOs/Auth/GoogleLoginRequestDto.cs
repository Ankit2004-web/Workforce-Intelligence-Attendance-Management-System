namespace AttendanceSystem.DTOs.Auth;

public sealed class GoogleLoginRequestDto
{
    public string Code { get; set; } = string.Empty;

    public string CodeVerifier { get; set; } = string.Empty;

    public string RedirectUri { get; set; } = string.Empty;
}
