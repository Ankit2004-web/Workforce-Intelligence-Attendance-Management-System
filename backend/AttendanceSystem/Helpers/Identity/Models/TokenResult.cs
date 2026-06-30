using System.Security.Claims;

namespace AttendanceSystem.Helpers.Identity.Models;

internal sealed class TokenResult
{
    public string AccessToken { get; init; } = string.Empty;

    public string RefreshToken { get; init; } = string.Empty;

    public DateTime ExpiresAt { get; init; }

    public IReadOnlyList<Claim> Claims { get; init; } = [];
}
