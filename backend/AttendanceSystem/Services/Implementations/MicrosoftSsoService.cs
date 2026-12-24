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

public sealed class MicrosoftSsoService(
    IHttpClientFactory httpClientFactory,
    ISystemSettingRepository systemSettingRepository,
    IOptions<MicrosoftSsoSettings> microsoftOptions,
    IOptions<NotificationSettings> notificationOptions,
    IConfiguration configuration,
    ILogger<MicrosoftSsoService> logger) : IMicrosoftSsoService
{
    public async Task<Result<GoogleIdentity>> ExchangeIdentityAsync(
        GoogleLoginRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code?.Trim() ?? string.Empty;
        var verifier = request.CodeVerifier?.Trim() ?? string.Empty;
        var redirectUri = request.RedirectUri?.Trim() ?? string.Empty;

        if (code.Length is 0 or > 2048 || verifier.Length is < 43 or > 128 || redirectUri.Length is 0 or > 500)
        {
            return Result<GoogleIdentity>.Failure("Microsoft sign-in details are invalid. Try again.");
        }

        if (!AllowedRedirectUris().Contains(redirectUri))
        {
            return Result<GoogleIdentity>.Failure("Microsoft redirect URI is not allowed for this application.");
        }

        var credentials = await ResolveCredentialsAsync(cancellationToken);
        if (!credentials.Enabled)
        {
            return Result<GoogleIdentity>.Failure("Microsoft sign-in is not configured yet.");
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
            logger.LogWarning(ex, "Microsoft authorization code exchange failed");
            return Result<GoogleIdentity>.Failure("Microsoft could not complete sign-in. Check the client ID, secret, and redirect URI.");
        }

        try
        {
            return await ReadVerifiedIdentityAsync(client, idToken, credentials, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Microsoft ID token validation failed");
            return Result<GoogleIdentity>.Failure("Microsoft sign-in could not be verified.");
        }
    }

    private async Task<(bool Enabled, string TenantId, string ClientId, string ClientSecret)> ResolveCredentialsAsync(
        CancellationToken cancellationToken)
    {
        var setting = await systemSettingRepository.GetByKeyAsync(SsoConfigParser.SettingKey, cancellationToken);
        var stored = SsoConfigParser.Parse(setting?.SettingValue);
        var app = microsoftOptions.Value;
        var clientId = First(stored.ClientId, app.ClientId);
        var clientSecret = First(stored.MicrosoftClientSecret, app.ClientSecret);
        var tenant = NormalizeTenant(First(stored.TenantId, app.TenantId));

        return (!string.IsNullOrWhiteSpace(clientId) && !string.IsNullOrWhiteSpace(clientSecret), tenant, clientId, clientSecret);
    }

    private static async Task<string> ExchangeCodeAsync(
        HttpClient client,
        string code,
        string verifier,
        string redirectUri,
        (bool Enabled, string TenantId, string ClientId, string ClientSecret) credentials,
        CancellationToken cancellationToken)
    {
        using var content = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["client_id"] = credentials.ClientId,
            ["client_secret"] = credentials.ClientSecret,
            ["code"] = code,
            ["redirect_uri"] = redirectUri,
            ["grant_type"] = "authorization_code",
            ["code_verifier"] = verifier,
            ["scope"] = "openid profile email",
        });

        using var response = await client.PostAsync(
            $"https://login.microsoftonline.com/{credentials.TenantId}/oauth2/v2.0/token",
            content,
            cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw new InvalidOperationException($"Microsoft token endpoint returned {(int)response.StatusCode}");
        }

        using var doc = JsonDocument.Parse(body);
        var idToken = doc.RootElement.TryGetProperty("id_token", out var token) ? token.GetString() : null;
        if (string.IsNullOrWhiteSpace(idToken))
        {
            throw new InvalidOperationException("Microsoft response did not include an ID token");
        }

        return idToken;
    }

    private static async Task<Result<GoogleIdentity>> ReadVerifiedIdentityAsync(
        HttpClient client,
        string idToken,
        (bool Enabled, string TenantId, string ClientId, string ClientSecret) credentials,
        CancellationToken cancellationToken)
    {
        var certs = await client.GetStringAsync(
            $"https://login.microsoftonline.com/{credentials.TenantId}/discovery/v2.0/keys",
            cancellationToken);
        var handler = new JwtSecurityTokenHandler { MapInboundClaims = false };
        var principal = handler.ValidateToken(idToken, new TokenValidationParameters
        {
            ValidateIssuer = true,
            IssuerValidator = (issuer, _, _) => ValidateIssuer(issuer, credentials.TenantId),
            ValidateAudience = true,
            ValidAudience = credentials.ClientId,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKeys = new JsonWebKeySet(certs).GetSigningKeys(),
            ClockSkew = TimeSpan.FromMinutes(2),
        }, out _);

        var email = principal.FindFirst("email")?.Value?.Trim();
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            email = principal.FindFirst("preferred_username")?.Value?.Trim();
        }

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            return Result<GoogleIdentity>.Failure("Microsoft did not provide an email address for this account.");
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

    private static string NormalizeTenant(string tenant)
    {
        if (string.IsNullOrWhiteSpace(tenant)
            || Guid.TryParse(tenant, out _))
        {
            return "common";
        }

        return tenant.Trim();
    }

    private static string ValidateIssuer(string issuer, string tenant)
    {
        var restricted = !tenant.Equals("common", StringComparison.OrdinalIgnoreCase)
            && !tenant.Equals("organizations", StringComparison.OrdinalIgnoreCase)
            && !tenant.Equals("consumers", StringComparison.OrdinalIgnoreCase);
        if (restricted)
        {
            var expected = $"https://login.microsoftonline.com/{tenant}/v2.0";
            if (string.Equals(issuer, expected, StringComparison.OrdinalIgnoreCase))
            {
                return issuer;
            }

            throw new SecurityTokenInvalidIssuerException("Microsoft account is from a different organization.");
        }

        if (issuer.StartsWith("https://login.microsoftonline.com/", StringComparison.OrdinalIgnoreCase)
            && issuer.EndsWith("/v2.0", StringComparison.OrdinalIgnoreCase))
        {
            return issuer;
        }

        throw new SecurityTokenInvalidIssuerException("Microsoft sign-in issuer was not recognized.");
    }

    private IReadOnlySet<string> AllowedRedirectUris()
    {
        var urls = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        Add(urls, notificationOptions.Value.AppBaseUrl);
        foreach (var origin in configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
        {
            Add(urls, origin);
        }

        return urls;
    }

    private static void Add(HashSet<string> urls, string? origin)
    {
        if (!string.IsNullOrWhiteSpace(origin))
        {
            urls.Add(SsoConfigParser.MicrosoftRedirectUri(origin));
        }
    }

    private static string First(string? first, string? second)
    {
        return !string.IsNullOrWhiteSpace(first) ? first.Trim() : (second ?? string.Empty).Trim();
    }

    private static string TrimName(string value)
    {
        var trimmed = value.Trim();
        return trimmed.Length <= 100 ? trimmed : trimmed[..100];
    }
}
