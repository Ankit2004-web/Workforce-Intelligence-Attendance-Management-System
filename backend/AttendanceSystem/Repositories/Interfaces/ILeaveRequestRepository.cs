using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface ILeaveRequestRepository : IRepository<LeaveRequest>
{
    Task<LeaveRequest?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<LeaveRequest>> GetByEmployeeAsync(
        long employeeId,
        CancellationToken cancellationToken = default);

    Task<bool> HasApprovedLeaveOnDateAsync(
        long employeeId,
        DateOnly date,
        CancellationToken cancellationToken = default);
}
