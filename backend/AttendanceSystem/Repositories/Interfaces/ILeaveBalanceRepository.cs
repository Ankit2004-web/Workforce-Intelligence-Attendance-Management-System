using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Repositories.Interfaces;

public interface ILeaveBalanceRepository : IRepository<LeaveBalance>
{
    Task<LeaveBalance?> GetByEmployeeTypeAndYearAsync(
        long employeeId,
        long leaveTypeId,
        int balanceYear,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<LeaveBalance>> GetByEmployeeAndYearAsync(
        long employeeId,
        int balanceYear,
        CancellationToken cancellationToken = default);
}
