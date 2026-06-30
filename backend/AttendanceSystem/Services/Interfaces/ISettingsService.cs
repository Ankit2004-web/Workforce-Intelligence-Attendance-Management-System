using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.DTOs.Settings;
using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface ISettingsService
{
    Task<Result<IReadOnlyList<SettingsDto>>> GetSettingsAsync(
        string? settingGroup,
        CancellationToken cancellationToken = default);

    Task<Result<SettingsDto>> UpdateSettingsAsync(
        UpdateSettingsDto request,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<SettingsDto>>> BatchUpdateSettingsAsync(
        BatchUpdateSettingsDto request,
        CancellationToken cancellationToken = default);

    Task<Result<string>> TestTeamsWebhookAsync(
        string? webhookUrl,
        CancellationToken cancellationToken = default);

    Task<Result<SsoPublicConfigDto>> GetSsoPublicConfigAsync(
        CancellationToken cancellationToken = default);
}