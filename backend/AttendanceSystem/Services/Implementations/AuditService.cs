using AttendanceSystem.DTOs.Audit;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class AuditService(
    IAuditLogRepository auditLogRepository,
    ILogger<AuditService> logger) : IAuditService
{
    public async Task<Result<IReadOnlyList<AuditLogDto>>> GetRecentAsync(
        int limit = 10,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var cappedLimit = Math.Clamp(limit, 1, 50);
            var logs = await auditLogRepository.GetRecentAsync(cappedLimit, cancellationToken);

            var items = logs.Select(log => new AuditLogDto
            {
                Id = log.Id,
                EventTime = log.EventTime,
                Action = log.Action,
                EntityType = log.EntityType,
                UserEmail = log.User?.Email,
                UserName = log.User?.FullName,
                IpAddress = log.IpAddress,
            }).ToList();

            return Result<IReadOnlyList<AuditLogDto>>.Success(items);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load recent audit logs");
            return Result<IReadOnlyList<AuditLogDto>>.Failure("Unable to retrieve audit logs.");
        }
    }
}
