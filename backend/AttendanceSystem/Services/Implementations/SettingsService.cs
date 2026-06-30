using System.Net.Http.Json;
using System.Text.Json;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.DTOs.Settings;
using AttendanceSystem.Helpers;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class SettingsService(
    ISystemSettingRepository systemSettingRepository,
    IUnitOfWork unitOfWork,
    IHttpClientFactory httpClientFactory,
    ILogger<SettingsService> logger) : ISettingsService
{
    public async Task<Result<IReadOnlyList<SettingsDto>>> GetSettingsAsync(
        string? settingGroup,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var query = systemSettingRepository.Query();

            if (!string.IsNullOrWhiteSpace(settingGroup))
            {
                var integrationKey = SettingsGroupResolver.IntegrationSettingKey(settingGroup);
                if (integrationKey is not null)
                {
                    query = query.Where(s => s.SettingKey == integrationKey);
                }
                else
                {
                    var dbGroup = SettingsGroupResolver.ResolveDbGroup(settingGroup);
                    query = query.Where(s => s.SettingGroup == dbGroup);
                }
            }

            var settings = await query
                .OrderBy(s => s.SettingGroup)
                .ThenBy(s => s.SettingKey)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<SettingsDto>>.Success(
                settings.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve Newmark system settings");
            return Result<IReadOnlyList<SettingsDto>>.Failure("Unable to retrieve system settings.");
        }
    }

    public async Task<Result<SettingsDto>> UpdateSettingsAsync(
        UpdateSettingsDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var setting = await systemSettingRepository.GetByKeyAsync(request.SettingKey, cancellationToken);
            if (setting is null)
            {
                return Result<SettingsDto>.Failure(
                    $"Setting '{request.SettingKey}' not found. Example: App.DefaultTimeZone for Newmark India.");
            }

            if (setting.IsEncrypted)
            {
                return Result<SettingsDto>.Failure(
                    "Encrypted settings must be updated through the Newmark security admin console.");
            }

            setting.SettingValue = request.SettingValue.Trim();
            setting.UpdatedAt = DateTime.UtcNow;

            systemSettingRepository.Update(setting);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            logger.LogInformation(
                "Updated Newmark setting {SettingKey} in group {SettingGroup}",
                setting.SettingKey,
                setting.SettingGroup);

            return Result<SettingsDto>.Success(DtoMappers.ToDto(setting));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update setting {SettingKey}", request.SettingKey);
            return Result<SettingsDto>.Failure("Unable to update system setting.");
        }
    }

    public async Task<Result<IReadOnlyList<SettingsDto>>> BatchUpdateSettingsAsync(
        BatchUpdateSettingsDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.Settings.Count == 0)
        {
            return Result<IReadOnlyList<SettingsDto>>.Failure("No settings provided.");
        }

        try
        {
            var dbGroup = SettingsGroupResolver.ResolveDbGroup(request.Group);
            var updated = new List<SettingsDto>(request.Settings.Count);

            foreach (var item in request.Settings)
            {
                if (string.IsNullOrWhiteSpace(item.SettingKey))
                {
                    continue;
                }

                var setting = await systemSettingRepository.GetByKeyAsync(item.SettingKey, cancellationToken);
                if (setting is null)
                {
                    setting = new Models.Entities.SystemSetting
                    {
                        SettingKey = item.SettingKey.Trim(),
                        SettingValue = item.SettingValue.Trim(),
                        SettingGroup = dbGroup,
                        DataType = item.DataType ?? "String",
                        Description = item.Description,
                        IsEncrypted = false,
                        UpdatedAt = DateTime.UtcNow,
                    };
                    await systemSettingRepository.AddAsync(setting, cancellationToken);
                }
                else
                {
                    if (setting.IsEncrypted)
                    {
                        return Result<IReadOnlyList<SettingsDto>>.Failure(
                            $"Encrypted setting '{setting.SettingKey}' cannot be updated through this API.");
                    }

                    setting.SettingValue = item.SettingValue.Trim();
                    setting.SettingGroup = string.IsNullOrWhiteSpace(dbGroup) ? setting.SettingGroup : dbGroup;
                    setting.UpdatedAt = DateTime.UtcNow;
                    systemSettingRepository.Update(setting);
                }

                updated.Add(DtoMappers.ToDto(setting));
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);

            logger.LogInformation(
                "Batch updated {Count} settings in group {Group}",
                updated.Count,
                request.Group);

            return Result<IReadOnlyList<SettingsDto>>.Success(updated);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to batch update settings for group {Group}", request.Group);
            return Result<IReadOnlyList<SettingsDto>>.Failure("Unable to update system settings.");
        }
    }

    public async Task<Result<string>> TestTeamsWebhookAsync(
        string? webhookUrl,
        CancellationToken cancellationToken = default)
    {
        var url = webhookUrl?.Trim();
        if (string.IsNullOrWhiteSpace(url))
        {
            var settings = await GetSettingsAsync("teams", cancellationToken);
            if (settings.IsSuccess)
            {
                url = ParseTeamsWebhook(settings.Value);
            }
        }

        if (string.IsNullOrWhiteSpace(url))
        {
            return Result<string>.Failure("Teams webhook URL is not configured.");
        }

        try
        {
            var payload = new
            {
                type = "message",
                attachments = new[]
                {
                    new
                    {
                        contentType = "application/vnd.microsoft.card.adaptive",
                        content = new
                        {
                            type = "AdaptiveCard",
                            version = "1.4",
                            body = new object[]
                            {
                                new { type = "TextBlock", text = "WFIMS connection test", weight = "Bolder", size = "Medium" },
                                new { type = "TextBlock", text = "Microsoft Teams integration is configured correctly.", wrap = true },
                            },
                        },
                    },
                },
            };

            var client = httpClientFactory.CreateClient();
            var response = await client.PostAsJsonAsync(url, payload, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync(cancellationToken);
                return Result<string>.Failure($"Webhook returned {(int)response.StatusCode}: {body}");
            }

            return Result<string>.Success("Teams webhook test succeeded.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Teams webhook test failed");
            return Result<string>.Failure(ex.Message);
        }
    }

    public async Task<Result<SsoPublicConfigDto>> GetSsoPublicConfigAsync(
        CancellationToken cancellationToken = default)
    {
        var settings = await GetSettingsAsync("sso", cancellationToken);
        if (!settings.IsSuccess)
        {
            return Result<SsoPublicConfigDto>.Failure(settings.Error!);
        }

        var config = ParseSsoConfig(settings.Value);
        return Result<SsoPublicConfigDto>.Success(new SsoPublicConfigDto
        {
            Enabled = config.Connected
                && !string.IsNullOrWhiteSpace(config.TenantId)
                && !string.IsNullOrWhiteSpace(config.ClientId),
            TenantId = config.TenantId,
            ClientId = config.ClientId,
            RedirectUri = config.RedirectUri,
        });
    }

    private static string? ParseTeamsWebhook(IReadOnlyList<SettingsDto> settings)
    {
        var raw = settings.FirstOrDefault(s => s.SettingKey == "Integration.Teams")?.SettingValue;
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        try
        {
            using var doc = JsonDocument.Parse(raw);
            return doc.RootElement.TryGetProperty("webhookUrl", out var url)
                ? url.GetString()
                : null;
        }
        catch
        {
            return null;
        }
    }

    private static (bool Connected, string? TenantId, string? ClientId, string? RedirectUri) ParseSsoConfig(
        IReadOnlyList<SettingsDto> settings)
    {
        var raw = settings.FirstOrDefault(s => s.SettingKey == "Integration.SSO")?.SettingValue;
        if (string.IsNullOrWhiteSpace(raw))
        {
            return (false, null, null, null);
        }

        try
        {
            using var doc = JsonDocument.Parse(raw);
            var root = doc.RootElement;
            var connected = root.TryGetProperty("connected", out var connectedProp)
                && connectedProp.ValueKind == JsonValueKind.True;
            var tenantId = root.TryGetProperty("tenantId", out var tenantProp) ? tenantProp.GetString() : null;
            var clientId = root.TryGetProperty("clientId", out var clientProp) ? clientProp.GetString() : null;
            var redirectUri = root.TryGetProperty("redirectUri", out var redirectProp) ? redirectProp.GetString() : null;
            return (connected, tenantId, clientId, redirectUri);
        }
        catch
        {
            return (false, null, null, null);
        }
    }
}
