using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface ISystemSettingRepository : IRepository<SystemSetting>
{
    Task<IReadOnlyList<SystemSetting>> GetByGroupAsync(
        string settingGroup,
        CancellationToken cancellationToken = default);

    Task<SystemSetting?> GetByKeyAsync(
        string settingKey,
        CancellationToken cancellationToken = default);
}
