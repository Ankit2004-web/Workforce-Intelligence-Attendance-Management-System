using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class SystemSettingRepository(ApplicationDbContext context)
    : Repository<SystemSetting>(context), ISystemSettingRepository
{
    public async Task<IReadOnlyList<SystemSetting>> GetByGroupAsync(
        string settingGroup,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Where(s => s.SettingGroup == settingGroup)
            .OrderBy(s => s.SettingKey)
            .ToListAsync(cancellationToken);
    }

    public async Task<SystemSetting?> GetByKeyAsync(
        string settingKey,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(s => s.SettingKey == settingKey, cancellationToken);
    }
}
