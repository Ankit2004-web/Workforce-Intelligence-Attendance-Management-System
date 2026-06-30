using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class LeaveBalanceRepository(ApplicationDbContext context)
    : Repository<LeaveBalance>(context), ILeaveBalanceRepository
{
    public async Task<LeaveBalance?> GetByEmployeeTypeAndYearAsync(
        long employeeId,
        long leaveTypeId,
        int balanceYear,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(b => b.LeaveType)
            .FirstOrDefaultAsync(
                b => b.EmployeeId == employeeId
                    && b.LeaveTypeId == leaveTypeId
                    && b.BalanceYear == balanceYear,
                cancellationToken);
    }

    public async Task<IReadOnlyList<LeaveBalance>> GetByEmployeeAndYearAsync(
        long employeeId,
        int balanceYear,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(b => b.LeaveType)
            .Where(b => b.EmployeeId == employeeId && b.BalanceYear == balanceYear)
            .ToListAsync(cancellationToken);
    }
}
