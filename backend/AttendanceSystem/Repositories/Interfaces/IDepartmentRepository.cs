using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface IDepartmentRepository : IRepository<Department>
{
    Task<Department?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Department?> GetByCodeAsync(string departmentCode, CancellationToken cancellationToken = default);
}
