using AttendanceSystem.DTOs.Audit;
using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface IAuditService
{
    Task<Result<IReadOnlyList<AuditLogDto>>> GetRecentAsync(
        int limit = 10,
        CancellationToken cancellationToken = default);
}
