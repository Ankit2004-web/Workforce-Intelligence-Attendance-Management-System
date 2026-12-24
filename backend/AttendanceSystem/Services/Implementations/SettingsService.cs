using System.Net.Http.Json;
using System.Text.Json;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.DTOs.Settings;
using AttendanceSystem.Helpers;
using AttendanceSystem.Helpers.Identity.Models;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Helpers.Notifications;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AttendanceSystem.Services.Implementations;

public class SettingsService(
    ISystemSettingRepository systemSettingRepository,
    IUnitOfWork unitOfWork,
    IHttpClientFactory httpClientFactory,
    IOptions<GoogleSsoSettings> googleOptions,
    IOptions<MicrosoftSsoSettings> microsoftOptions,
    IOptions<NotificationSettings> notificationOptions,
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
                settings.Select(ToPublicDto).ToList());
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
                if (string.Equals(item.SettingKey, SsoConfigParser.SettingKey, StringComparison.OrdinalIgnoreCase))
                {
                    item.SettingValue = SsoConfigParser.MergeSecret(item.SettingValue, setting?.SettingValue);
                }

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

                updated.Add(ToPublicDto(setting));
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
        var setting = await systemSettingRepository.GetByKeyAsync(SsoConfigParser.SettingKey, cancellationToken);
        var config = SsoConfigParser.Parse(setting?.SettingValue);
        var googleClientId = FirstNonEmpty(config.GoogleClientId, googleOptions.Value.ClientId);
        var googleSecret = FirstNonEmpty(config.GoogleClientSecret, googleOptions.Value.ClientSecret);
        var microsoftClientId = FirstNonEmpty(config.ClientId, microsoftOptions.Value.ClientId);
        var microsoftSecret = FirstNonEmpty(config.MicrosoftClientSecret, microsoftOptions.Value.ClientSecret);
        var microsoftTenant = FirstNonEmpty(config.TenantId, microsoftOptions.Value.TenantId);
        if (string.IsNullOrWhiteSpace(microsoftTenant) || Guid.TryParse(microsoftTenant, out _))
        {
            microsoftTenant = "common";
        }

        var microsoftEnabled = !string.IsNullOrWhiteSpace(microsoftClientId)
            && !string.IsNullOrWhiteSpace(microsoftSecret);
        return Result<SsoPublicConfigDto>.Success(new SsoPublicConfigDto
        {
            Enabled = microsoftEnabled,
            TenantId = microsoftEnabled ? microsoftTenant : null,
            ClientId = microsoftEnabled ? microsoftClientId : null,
            RedirectUri = SsoConfigParser.MicrosoftRedirectUri(notificationOptions.Value.AppBaseUrl),
            MicrosoftEnabled = microsoftEnabled,
            MicrosoftClientId = microsoftEnabled ? microsoftClientId : null,
            MicrosoftTenantId = microsoftEnabled ? microsoftTenant : null,
            MicrosoftRedirectUri = SsoConfigParser.MicrosoftRedirectUri(notificationOptions.Value.AppBaseUrl),
            GoogleEnabled = !string.IsNullOrWhiteSpace(googleClientId)
                && !string.IsNullOrWhiteSpace(googleSecret),
            GoogleClientId = string.IsNullOrWhiteSpace(googleClientId) ? null : googleClientId,
            GoogleRedirectUri = SsoConfigParser.GoogleRedirectUri(notificationOptions.Value.AppBaseUrl),
        });
    }

    private static SettingsDto ToPublicDto(Models.Entities.SystemSetting setting)
    {
        var dto = DtoMappers.ToDto(setting);
        if (string.Equals(setting.SettingKey, SsoConfigParser.SettingKey, StringComparison.OrdinalIgnoreCase)
            && !string.IsNullOrWhiteSpace(dto.SettingValue))
        {
            dto.SettingValue = SsoConfigParser.Redact(dto.SettingValue);
        }

        return dto;
    }

    private static string FirstNonEmpty(string? first, string? second)
    {
        return !string.IsNullOrWhiteSpace(first) ? first.Trim() : (second ?? string.Empty).Trim();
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

}
