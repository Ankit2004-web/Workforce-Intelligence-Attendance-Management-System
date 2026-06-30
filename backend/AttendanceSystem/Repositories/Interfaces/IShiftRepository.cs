using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface IShiftRepository : IRepository<Shift>
{
    Task<Shift?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Shift?> GetByCodeAsync(string templateCode, CancellationToken cancellationToken = default);
}
