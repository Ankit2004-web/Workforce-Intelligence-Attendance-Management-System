using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class EmployeeRepository(ApplicationDbContext context)
    : Repository<Employee>(context), IEmployeeRepository
{
    public async Task<Employee?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(e => e.PublicId == publicId, cancellationToken);
    }

    public async Task<Employee?> GetByEmployeeCodeAsync(string employeeCode, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(e => e.EmployeeCode == employeeCode, cancellationToken);
    }

    public async Task<Employee?> GetWithDetailsAsync(long id, CancellationToken cancellationToken = default)
    {
        return await Query()
            .Include(e => e.Department)
            .Include(e => e.Location)
            .Include(e => e.Manager)
            .Include(e => e.User)
            .Include(e => e.WorkingShiftTemplate)
            .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
    }
}
