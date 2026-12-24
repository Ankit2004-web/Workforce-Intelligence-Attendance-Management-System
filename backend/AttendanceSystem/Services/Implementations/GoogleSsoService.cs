using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Helpers;
using AttendanceSystem.Helpers.Identity.Models;
using AttendanceSystem.Helpers.Notifications;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace AttendanceSystem.Services.Implementations;

public sealed class GoogleSsoService(
    IHttpClientFactory httpClientFactory,
    ISystemSettingRepository systemSettingRepository,
    IOptions<GoogleSsoSettings> googleOptions,
    IOptions<NotificationSettings> notificationOptions,
    IConfiguration configuration,
    ILogger<GoogleSsoService> logger) : IGoogleSsoService
{
    public async Task<Result<GoogleIdentity>> ExchangeIdentityAsync(
        GoogleLoginRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code?.Trim() ?? string.Empty;
        var verifier = request.CodeVerifier?.Trim() ?? string.Empty;
        var redirectUri = request.RedirectUri?.Trim() ?? string.Empty;

        if (code.Length is 0 or > 2048 || !IsPkceVerifier(verifier) || redirectUri.Length is 0 or > 500)
        {
            return Result<GoogleIdentity>.Failure("Google sign-in details are invalid. Try again.");
        }

        if (!AllowedRedirectUris().Contains(redirectUri))
        {
            return Result<GoogleIdentity>.Failure("Google redirect URI is not allowed for this application.");
        }

        var credentials = await ResolveCredentialsAsync(cancellationToken);
        if (!credentials.Enabled)
        {
            return Result<GoogleIdentity>.Failure("Google sign-in is not configured yet.");
        }

        var client = httpClientFactory.CreateClient();
        client.Timeout = TimeSpan.FromSeconds(20);

        string idToken;
        try
        {
            idToken = await ExchangeCodeAsync(client, code, verifier, redirectUri, credentials, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Google authorization code exchange failed");
            return Result<GoogleIdentity>.Failure("Google could not complete sign-in. Check the client ID, secret, and redirect URI.");
        }

        try
        {
            return await ReadVerifiedIdentityAsync(client, idToken, credentials.ClientId, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Google ID token validation failed");
            return Result<GoogleIdentity>.Failure("Google sign-in could not be verified.");
        }
    }

    private async Task<(bool Enabled, string ClientId, string ClientSecret)> ResolveCredentialsAsync(
        CancellationToken cancellationToken)
    {
        var setting = await systemSettingRepository.GetByKeyAsync(SsoConfigParser.SettingKey, cancellationToken);
        var stored = SsoConfigParser.Parse(setting?.SettingValue);
        var app = googleOptions.Value;

        var clientId = FirstNonEmpty(stored.GoogleClientId, app.ClientId);
        var clientSecret = FirstNonEmpty(stored.GoogleClientSecret, app.ClientSecret);
        return (!string.IsNullOrWhiteSpace(clientId) && !string.IsNullOrWhiteSpace(clientSecret), clientId, clientSecret);
    }

    private static async Task<string> ExchangeCodeAsync(
        HttpClient client,
        string code,
        string verifier,
        string redirectUri,
        (bool Enabled, string ClientId, string ClientSecret) credentials,
        CancellationToken cancellationToken)
    {
        using var content = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["code"] = code,
            ["client_id"] = credentials.ClientId,
            ["client_secret"] = credentials.ClientSecret,
            ["redirect_uri"] = redirectUri,
            ["grant_type"] = "authorization_code",
            ["code_verifier"] = verifier,
        });

        using var response = await client.PostAsync(
            "https://oauth2.googleapis.com/token",
            content,
            cancellationToken);

        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw new InvalidOperationException($"Google token endpoint returned {(int)response.StatusCode}");
        }

        using var doc = JsonDocument.Parse(body);
        var idToken = doc.RootElement.TryGetProperty("id_token", out var token) ? token.GetString() : null;
        if (string.IsNullOrWhiteSpace(idToken))
        {
            throw new InvalidOperationException("Google response did not include an ID token");
        }

        return idToken;
    }

    private static async Task<Result<GoogleIdentity>> ReadVerifiedIdentityAsync(
        HttpClient client,
        string idToken,
        string clientId,
        CancellationToken cancellationToken)
    {
        var certs = await client.GetStringAsync("https://www.googleapis.com/oauth2/v3/certs", cancellationToken);
        var signingKeys = new JsonWebKeySet(certs).GetSigningKeys();
        var handler = new JwtSecurityTokenHandler { MapInboundClaims = false };
        var principal = handler.ValidateToken(idToken, new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuers = ["accounts.google.com", "https://accounts.google.com"],
            ValidateAudience = true,
            ValidAudience = clientId,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKeys = signingKeys,
            ClockSkew = TimeSpan.FromMinutes(2),
        }, out _);

        var email = principal.FindFirst("email")?.Value?.Trim();
        var verified = principal.FindFirst("email_verified")?.Value;
        var isVerified = string.Equals(verified, "true", StringComparison.OrdinalIgnoreCase);

        if (!isVerified || string.IsNullOrWhiteSpace(email))
        {
            return Result<GoogleIdentity>.Failure("Google did not verify this email address.");
        }

        var given = principal.FindFirst("given_name")?.Value?.Trim();
        var family = principal.FindFirst("family_name")?.Value?.Trim();
        if (string.IsNullOrWhiteSpace(given))
        {
            var fullName = principal.FindFirst("name")?.Value?.Trim();
            if (!string.IsNullOrWhiteSpace(fullName))
            {
                var parts = fullName.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
                given = parts[0];
                if (string.IsNullOrWhiteSpace(family) && parts.Length > 1)
                {
                    family = parts[1];
                }
            }
        }

        return Result<GoogleIdentity>.Success(new GoogleIdentity
        {
            Email = email,
            FirstName = TrimName(string.IsNullOrWhiteSpace(given) ? email.Split('@')[0] : given),
            LastName = TrimName(string.IsNullOrWhiteSpace(family) ? "User" : family),
        });
    }

    private static string TrimName(string value)
    {
        var trimmed = value.Trim();
        return trimmed.Length <= 100 ? trimmed : trimmed[..100];
    }

    private IReadOnlySet<string> AllowedRedirectUris()
    {
        var urls = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        AddRedirect(urls, notificationOptions.Value.AppBaseUrl);
        foreach (var origin in configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
        {
            AddRedirect(urls, origin);
        }

        return urls;
    }

    private static void AddRedirect(HashSet<string> urls, string? origin)
    {
        if (string.IsNullOrWhiteSpace(origin))
        {
            return;
        }

        urls.Add(SsoConfigParser.GoogleRedirectUri(origin));
    }

    private static string FirstNonEmpty(string? first, string? second)
    {
        return !string.IsNullOrWhiteSpace(first) ? first.Trim() : (second ?? string.Empty).Trim();
    }

    private static bool IsPkceVerifier(string verifier)
    {
        if (verifier.Length is < 43 or > 128)
        {
            return false;
        }

        foreach (var character in verifier)
        {
            if (!char.IsAsciiLetterOrDigit(character) && character is not '-' and not '.' and not '_' and not '~')
            {
                return false;
            }
        }

        return true;
    }
}
