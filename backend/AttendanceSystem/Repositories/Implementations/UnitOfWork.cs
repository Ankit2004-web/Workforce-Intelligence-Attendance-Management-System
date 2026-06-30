using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Data;

namespace AttendanceSystem.Repositories.Implementations;

public class UnitOfWork(ApplicationDbContext context) : IUnitOfWork
{
    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return context.SaveChangesAsync(cancellationToken);
    }
}
