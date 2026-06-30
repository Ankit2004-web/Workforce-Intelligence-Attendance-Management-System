using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface IRoleRepository : IRepository<Role>
{
    Task<Role?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Role?> GetByCodeAsync(string roleCode, CancellationToken cancellationToken = default);

    Task<Role?> GetWithPermissionsAsync(long id, CancellationToken cancellationToken = default);
}
