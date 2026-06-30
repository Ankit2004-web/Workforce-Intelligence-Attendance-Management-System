using System.Text;
using AttendanceSystem.Helpers.Identity.Models;
using Microsoft.IdentityModel.Tokens;

namespace AttendanceSystem.Helpers.Identity;

public static class JwtSigningKeyProvider
{
    internal const string DevelopmentSecretKey = "WFIMS-Newmark-Development-Secret-Key-Min32Chars!";
    private const string PlaceholderSecretKey = "REPLACE_WITH_LONG_SECURE_KEY";
    private const int MinimumKeyLengthBytes = 32;

    public static SymmetricSecurityKey GetSigningKey(JwtSettings settings)
    {
        var secret = ResolveSecretKey(settings);
        return new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
    }

    public static bool IsDevelopmentKey(JwtSettings settings) =>
        !UsesConfiguredSecretKey(settings);

    private static string ResolveSecretKey(JwtSettings settings)
    {
        if (UsesConfiguredSecretKey(settings))
        {
            return settings.SecretKey.Trim();
        }

        return DevelopmentSecretKey;
    }

    private static bool UsesConfiguredSecretKey(JwtSettings settings)
    {
        if (string.IsNullOrWhiteSpace(settings.SecretKey))
        {
            return false;
        }

        var secret = settings.SecretKey.Trim();
        if (string.Equals(secret, PlaceholderSecretKey, StringComparison.Ordinal))
        {
            return false;
        }

        return Encoding.UTF8.GetByteCount(secret) >= MinimumKeyLengthBytes;
    }
}
