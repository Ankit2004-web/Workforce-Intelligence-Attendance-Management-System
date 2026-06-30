using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class DepartmentRepository(ApplicationDbContext context)
    : Repository<Department>(context), IDepartmentRepository
{
    public async Task<Department?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(d => d.PublicId == publicId, cancellationToken);
    }

    public async Task<Department?> GetByCodeAsync(string departmentCode, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(d => d.DepartmentCode == departmentCode, cancellationToken);
    }
}
