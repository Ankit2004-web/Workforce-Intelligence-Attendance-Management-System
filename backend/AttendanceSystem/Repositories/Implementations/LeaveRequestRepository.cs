using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class LeaveRequestRepository(ApplicationDbContext context)
    : Repository<LeaveRequest>(context), ILeaveRequestRepository
{
    public async Task<LeaveRequest?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(l => l.PublicId == publicId, cancellationToken);
    }

    public async Task<IReadOnlyList<LeaveRequest>> GetByEmployeeAsync(
        long employeeId,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(l => l.LeaveType)
            .Include(l => l.ApprovalSteps)
            .Where(l => l.EmployeeId == employeeId)
            .OrderByDescending(l => l.SubmittedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> HasApprovedLeaveOnDateAsync(
        long employeeId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .AnyAsync(
                l => l.EmployeeId == employeeId
                     && l.Status == Models.Enums.LeaveRequestStatus.Approved
                     && l.StartDate <= date
                     && l.EndDate >= date,
                cancellationToken);
    }
}
