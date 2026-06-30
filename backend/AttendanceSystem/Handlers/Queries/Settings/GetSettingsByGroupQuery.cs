using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Settings;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Settings;

public sealed class GetSettingsByGroupQuery : IQuery<IReadOnlyList<SettingsDto>>
{
    /// <summary>e.g. General, Attendance, Leave, Security</summary>
    public string SettingGroup { get; init; } = "General";
}

public sealed class GetSettingsByGroupQueryHandler(ISettingsService settingsService)
    : IRequestHandler<GetSettingsByGroupQuery, Result<IReadOnlyList<SettingsDto>>>
{
    public Task<Result<IReadOnlyList<SettingsDto>>> Handle(
        GetSettingsByGroupQuery request,
        CancellationToken cancellationToken)
    {
        return settingsService.GetSettingsAsync(request.SettingGroup, cancellationToken);
    }
}
