using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface IEmployeeRepository : IRepository<Employee>
{
    Task<Employee?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Employee?> GetByEmployeeCodeAsync(string employeeCode, CancellationToken cancellationToken = default);

    Task<Employee?> GetWithDetailsAsync(long id, CancellationToken cancellationToken = default);
}
