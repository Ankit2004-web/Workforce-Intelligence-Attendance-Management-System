using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface IAttendanceRepository : IRepository<Attendance>
{
    Task<Attendance?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Attendance?> GetByEmployeeAndDateAsync(
        long employeeId,
        DateOnly attendanceDate,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Attendance>> GetByEmployeeDateRangeAsync(
        long employeeId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default);
}
