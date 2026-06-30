using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Repositories.Implementations;

public class ShiftRepository(ApplicationDbContext context)
    : Repository<Shift>(context), IShiftRepository
{
    public async Task<Shift?> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(s => s.PublicId == publicId, cancellationToken);
    }

    public async Task<Shift?> GetByCodeAsync(string templateCode, CancellationToken cancellationToken = default)
    {
        return await Query()
            .FirstOrDefaultAsync(s => s.TemplateCode == templateCode, cancellationToken);
    }
}
