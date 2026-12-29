using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Helpers.Identity.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace AttendanceSystem.Helpers.Identity;

public sealed class JwtTokenService(
    IOptions<JwtSettings> jwtOptions,
    ILogger<JwtTokenService> logger) : ITokenService
{
    private readonly JwtSettings _settings = jwtOptions.Value;

    public AuthTokenPair GenerateTokens(AuthTokenContext context)
    {
        var tokenResult = BuildTokenResult(context);
        return new AuthTokenPair
        {
            AccessToken = tokenResult.AccessToken,
            RefreshToken = tokenResult.RefreshToken,
            ExpiresAt = tokenResult.ExpiresAt
        };
    }

    public Guid? GetUserPublicIdFromRefreshToken(string refreshToken)
    {
        var principal = ValidateToken(refreshToken, validateLifetime: true);
        if (principal is null)
        {
            return null;
        }

        var tokenType = principal.FindFirstValue(AuthClaimTypes.TokenType);
        if (!string.Equals(tokenType, AuthClaimTypes.RefreshTokenType, StringComparison.Ordinal))
        {
            return null;
        }

        var userIdValue = principal.FindFirstValue(AuthClaimTypes.UserId)
            ?? principal.FindFirstValue(ClaimTypes.NameIdentifier);

        return Guid.TryParse(userIdValue, out var userId) ? userId : null;
    }

    private TokenResult BuildTokenResult(AuthTokenContext context)
    {
        var signingKey = GetSigningKey();
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);
        var accessExpiresAt = DateTime.UtcNow.AddMinutes(_settings.AccessTokenExpirationMinutes);

        var claims = BuildAccessClaims(context);
        var accessToken = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: accessExpiresAt,
            signingCredentials: credentials);

        var refreshClaims = BuildRefreshClaims(context);
        var refreshExpiresAt = DateTime.UtcNow.AddDays(_settings.RefreshTokenExpirationDays);
        var refreshToken = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: refreshClaims,
            notBefore: DateTime.UtcNow,
            expires: refreshExpiresAt,
            signingCredentials: credentials);

        var handler = new JwtSecurityTokenHandler();

        return new TokenResult
        {
            AccessToken = handler.WriteToken(accessToken),
            RefreshToken = handler.WriteToken(refreshToken),
            ExpiresAt = accessExpiresAt,
            Claims = claims
        };
    }

    private static List<Claim> BuildAccessClaims(AuthTokenContext context)
    {
        var claims = new List<Claim>
        {
            new(AuthClaimTypes.UserId, context.UserPublicId.ToString()),
            new(ClaimTypes.NameIdentifier, context.UserPublicId.ToString()),
            new(AuthClaimTypes.EmployeeCode, context.EmployeeCode),
            new(ClaimTypes.Email, context.Email),
            new(AuthClaimTypes.FullName, context.FullName),
            new(AuthClaimTypes.TokenType, "access")
        };

        foreach (var role in context.Roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        foreach (var code in context.RoleCodes)
        {
            var portalRole = PortalRoleClaim(code);
            if (portalRole is null || context.Roles.Contains(portalRole, StringComparer.OrdinalIgnoreCase))
            {
                continue;
            }

            claims.Add(new Claim(ClaimTypes.Role, portalRole));
        }

        foreach (var permission in context.Permissions)
        {
            claims.Add(new Claim(AuthClaimTypes.Permission, permission));
        }

        return claims;
    }

    private static string? PortalRoleClaim(string roleCode)
    {
        return roleCode.Trim().ToLowerInvariant() switch
        {
            "admin" => "Admin",
            "hr" => "HR",
            "manager" => "Manager",
            "employee" => "Employee",
            _ => null,
        };
    }

    private static List<Claim> BuildRefreshClaims(AuthTokenContext context)
    {
        return
        [
            new Claim(AuthClaimTypes.UserId, context.UserPublicId.ToString()),
            new Claim(ClaimTypes.NameIdentifier, context.UserPublicId.ToString()),
            new Claim(ClaimTypes.Email, context.Email),
            new Claim(AuthClaimTypes.TokenType, AuthClaimTypes.RefreshTokenType)
        ];
    }

    private SymmetricSecurityKey GetSigningKey()
    {
        if (JwtSigningKeyProvider.IsDevelopmentKey(_settings))
        {
            logger.LogWarning(
                "JWT SecretKey is not configured. Using development signing key for token generation.");
        }

        return JwtSigningKeyProvider.GetSigningKey(_settings);
    }

    private ClaimsPrincipal? ValidateToken(string token, bool validateLifetime)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return null;
        }

        var handler = new JwtSecurityTokenHandler();
        var validationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = _settings.Issuer,
            ValidateAudience = true,
            ValidAudience = _settings.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = GetSigningKey(),
            ValidateLifetime = validateLifetime,
            ClockSkew = TimeSpan.FromMinutes(1)
        };

        try
        {
            return handler.ValidateToken(token, validationParameters, out _);
        }
        catch (Exception ex)
        {
            logger.LogDebug(ex, "JWT validation failed");
            return null;
        }
    }
}
