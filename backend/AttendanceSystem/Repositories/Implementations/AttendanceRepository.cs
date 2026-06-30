using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class AttendanceRepository(ApplicationDbContext context)
    : Repository<Attendance>(context), IAttendanceRepository
{
    public async Task<Attendance?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(a => a.PublicId == publicId, cancellationToken);
    }

    public async Task<Attendance?> GetByEmployeeAndDateAsync(
        long employeeId,
        DateOnly attendanceDate,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(a => a.Events)
            .FirstOrDefaultAsync(
                a => a.EmployeeId == employeeId && a.AttendanceDate == attendanceDate,
                cancellationToken);
    }

    public async Task<IReadOnlyList<Attendance>> GetByEmployeeDateRangeAsync(
        long employeeId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default)
    {
        return await Query()
            .Where(a => a.EmployeeId == employeeId && a.AttendanceDate >= from && a.AttendanceDate <= to)
            .OrderByDescending(a => a.AttendanceDate)
            .ToListAsync(cancellationToken);
    }
}
