using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Notifications;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class NotificationService(
    IUserRepository userRepository,
    INotificationRepository notificationRepository,
    IRepository<UserNotificationPreference> preferenceRepository,
    ILeaveService leaveService,
    IAttendanceService attendanceService,
    IAttendanceCorrectionService attendanceCorrectionService,
    IUnitOfWork unitOfWork,
    ILogger<NotificationService> logger) : INotificationService
{
    private static readonly HashSet<string> ManagerRoles = new(StringComparer.OrdinalIgnoreCase)
    {
        "manager", "hr", "admin",
    };

    private static readonly Guid AttendanceInsightId = Guid.Parse("aaaaaaaa-1111-2222-3333-444455556661");
    private static readonly Guid LeaveInsightId = Guid.Parse("aaaaaaaa-1111-2222-3333-444455556662");

    public async Task<Result<IReadOnlyList<NotificationDto>>> GetNotificationsAsync(
        Guid userPublicId,
        string? status,
        IReadOnlyList<string>? roles = null,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.GetByPublicIdAsync(userPublicId, cancellationToken);
            if (user is null)
            {
                return Result<IReadOnlyList<NotificationDto>>.Failure(
                    "User not found. Example: arun.mehta@nmrk.com.");
            }

            NotificationDeliveryStatus? statusFilter = null;
            if (!string.IsNullOrWhiteSpace(status))
            {
                statusFilter = EnumMappings.ToNotificationDeliveryStatus(status);
            }

            var notifications = await notificationRepository.GetByRecipientAsync(
                user.Id, statusFilter, cancellationToken);

            var dtos = notifications.Select(DtoMappers.ToDto).ToList();
            var existingIds = dtos.Select(d => d.PublicId).ToHashSet();

            if (ShouldIncludeTeamAlerts(roles) && statusFilter is null or NotificationDeliveryStatus.Unread)
            {
                await AppendTeamAlertsAsync(dtos, existingIds, cancellationToken);
                await AppendInsightAlertsAsync(dtos, existingIds, cancellationToken);
            }

            dtos = dtos
                .OrderByDescending(d => d.CreatedAt)
                .ToList();

            return Result<IReadOnlyList<NotificationDto>>.Success(dtos);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to get notifications for user {UserPublicId}", userPublicId);
            return Result<IReadOnlyList<NotificationDto>>.Failure("Unable to retrieve notifications.");
        }
    }

    private static bool ShouldIncludeTeamAlerts(IReadOnlyList<string>? roles)
    {
        return roles?.Any(role => ManagerRoles.Contains(role)) == true;
    }

    private async Task AppendTeamAlertsAsync(
        List<NotificationDto> dtos,
        HashSet<Guid> existingIds,
        CancellationToken cancellationToken)
    {
        var pendingLeaves = await leaveService.GetPendingLeaveRequestsAsync(cancellationToken);
        if (pendingLeaves.IsSuccess)
        {
            foreach (var leave in pendingLeaves.Value!)
            {
                if (existingIds.Contains(leave.PublicId))
                {
                    continue;
                }

                dtos.Add(new NotificationDto
                {
                    PublicId = leave.PublicId,
                    Title = "Leave approval required",
                    Message = $"{leave.EmployeeName} requested {leave.LeaveTypeName} ({leave.StartDate:yyyy-MM-dd} to {leave.EndDate:yyyy-MM-dd}).",
                    Category = "Leave",
                    Status = "Unread",
                    Channel = "InApp",
                    CreatedAt = leave.SubmittedAt,
                    ModuleRoute = "/leave/approval",
                    IsActionItem = true,
                });
                existingIds.Add(leave.PublicId);
            }
        }

        var pendingCorrections = await attendanceCorrectionService.GetPendingAsync(cancellationToken);
        if (pendingCorrections.IsSuccess)
        {
            foreach (var correction in pendingCorrections.Value!)
            {
                if (existingIds.Contains(correction.PublicId))
                {
                    continue;
                }

                dtos.Add(new NotificationDto
                {
                    PublicId = correction.PublicId,
                    Title = "Attendance correction pending",
                    Message = $"{correction.EmployeeName} submitted a correction for {correction.AttendanceDate:yyyy-MM-dd}.",
                    Category = "Attendance",
                    Status = "Unread",
                    Channel = "InApp",
                    CreatedAt = correction.SubmittedAt,
                    ModuleRoute = "/attendance/approval",
                    IsActionItem = true,
                });
                existingIds.Add(correction.PublicId);
            }
        }
    }

    private async Task AppendInsightAlertsAsync(
        List<NotificationDto> dtos,
        HashSet<Guid> existingIds,
        CancellationToken cancellationToken)
    {
        if (dtos.Count >= 5)
        {
            return;
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var from = today.AddDays(-30);
        var historyResult = await attendanceService.GetOrganizationAttendanceHistoryAsync(
            from,
            today,
            null,
            cancellationToken);

        if (historyResult.IsSuccess && historyResult.Value!.Count > 0 && !existingIds.Contains(AttendanceInsightId))
        {
            var records = historyResult.Value;
            var presentCount = records.Count(record =>
                string.Equals(record.Status, "Present", StringComparison.OrdinalIgnoreCase)
                || string.Equals(record.Status, "Late", StringComparison.OrdinalIgnoreCase)
                || string.Equals(record.Status, "Half Day", StringComparison.OrdinalIgnoreCase));
            var rate = (int)Math.Round(100.0 * presentCount / records.Count);

            dtos.Add(new NotificationDto
            {
                PublicId = AttendanceInsightId,
                Title = "Team attendance snapshot",
                Message = $"Team attendance is {rate}% across {records.Count} records in the last 30 days.",
                Category = "Reports",
                Status = "Unread",
                Channel = "InApp",
                CreatedAt = DateTime.UtcNow,
                ModuleRoute = "/reports/attendance",
                IsActionItem = true,
            });
            existingIds.Add(AttendanceInsightId);
        }

        if (dtos.Count >= 5)
        {
            return;
        }

        var leaveResult = await leaveService.GetAllLeaveRequestsAsync(cancellationToken);
        if (leaveResult.IsSuccess && leaveResult.Value!.Count > 0 && !existingIds.Contains(LeaveInsightId))
        {
            var leaves = leaveResult.Value;
            var pendingCount = leaves.Count(leave =>
                string.Equals(leave.Status, "Pending", StringComparison.OrdinalIgnoreCase));
            var approvedCount = leaves.Count(leave =>
                string.Equals(leave.Status, "Approved", StringComparison.OrdinalIgnoreCase));

            dtos.Add(new NotificationDto
            {
                PublicId = LeaveInsightId,
                Title = "Leave activity summary",
                Message = pendingCount > 0
                    ? $"{pendingCount} leave request(s) pending review and {approvedCount} approved record(s)."
                    : $"{approvedCount} approved leave record(s) are available for reporting.",
                Category = "Reports",
                Status = "Unread",
                Channel = "InApp",
                CreatedAt = DateTime.UtcNow,
                ModuleRoute = "/reports/leave",
                IsActionItem = true,
            });
            existingIds.Add(LeaveInsightId);
        }
    }

    public async Task<Result> MarkAsReadAsync(
        Guid notificationPublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var notification = await notificationRepository.GetByPublicIdAsync(
                notificationPublicId, cancellationToken);

            if (notification is null)
            {
                return Result.Failure("Notification not found.");
            }

            if (notification.Status == NotificationDeliveryStatus.Read)
            {
                return Result.Success();
            }

            notification.MarkAsRead(DateTime.UtcNow);
            notificationRepository.Update(notification);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            logger.LogInformation("Notification {PublicId} marked as read", notificationPublicId);
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to mark notification {PublicId} as read", notificationPublicId);
            return Result.Failure("Unable to update notification status.");
        }
    }

    public async Task<Result> MarkAllAsReadAsync(
        Guid userPublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.GetByPublicIdAsync(userPublicId, cancellationToken);
            if (user is null)
            {
                return Result.Failure("User not found.");
            }

            var unread = await notificationRepository.GetByRecipientAsync(
                user.Id,
                NotificationDeliveryStatus.Unread,
                cancellationToken);

            foreach (var notification in unread)
            {
                notification.MarkAsRead(DateTime.UtcNow);
                notificationRepository.Update(notification);
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to mark all notifications as read for {UserPublicId}", userPublicId);
            return Result.Failure("Unable to mark all notifications as read.");
        }
    }

    public async Task<Result> ArchiveAsync(
        Guid notificationPublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var notification = await notificationRepository.GetByPublicIdAsync(
                notificationPublicId,
                cancellationToken);
            if (notification is null)
            {
                return Result.Failure("Notification not found.");
            }

            notification.Archive();
            notificationRepository.Update(notification);
            await unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to archive notification {PublicId}", notificationPublicId);
            return Result.Failure("Unable to archive notification.");
        }
    }

    public async Task<Result<NotificationPreferencesDto>> GetPreferencesAsync(
        Guid userPublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.GetByPublicIdAsync(userPublicId, cancellationToken);
            if (user is null)
            {
                return Result<NotificationPreferencesDto>.Failure("User not found.");
            }

            var preferences = await preferenceRepository.Query()
                .Where(p => p.UserId == user.Id)
                .OrderBy(p => p.PreferenceKey)
                .Select(p => new NotificationPreferenceDto
                {
                    PreferenceKey = p.PreferenceKey,
                    InAppEnabled = p.InAppEnabled,
                    EmailEnabled = p.EmailEnabled,
                    TeamsEnabled = p.TeamsEnabled,
                    Frequency = p.Frequency
                })
                .ToListAsync(cancellationToken);

            return Result<NotificationPreferencesDto>.Success(new NotificationPreferencesDto
            {
                Preferences = preferences
            });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load notification preferences for {UserPublicId}", userPublicId);
            return Result<NotificationPreferencesDto>.Failure("Unable to retrieve notification preferences.");
        }
    }

    public async Task<Result<NotificationPreferencesDto>> UpdatePreferencesAsync(
        Guid userPublicId,
        UpdateNotificationPreferencesDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.GetByPublicIdAsync(userPublicId, cancellationToken);
            if (user is null)
            {
                return Result<NotificationPreferencesDto>.Failure("User not found.");
            }

            var payload = (request?.Preferences ?? [])
                .Where(p => !string.IsNullOrWhiteSpace(p.PreferenceKey))
                .ToList();

            var keys = payload.Select(p => p.PreferenceKey.Trim()).Distinct().ToList();
            var existing = await preferenceRepository.Query()
                .Where(p => p.UserId == user.Id && keys.Contains(p.PreferenceKey))
                .ToListAsync(cancellationToken);

            foreach (var dto in payload)
            {
                var key = dto.PreferenceKey.Trim();
                var row = existing.FirstOrDefault(p => p.PreferenceKey == key);
                var isNew = row is null;
                if (isNew)
                {
                    row = new UserNotificationPreference
                    {
                        UserId = user.Id,
                        PreferenceKey = key,
                    };
                }

                row!.InAppEnabled = dto.InAppEnabled;
                row.EmailEnabled = dto.EmailEnabled;
                row.TeamsEnabled = dto.TeamsEnabled;
                row.Frequency = NormalizeFrequency(dto.Frequency);
                row.UpdatedAt = DateTime.UtcNow;

                if (isNew)
                {
                    await preferenceRepository.AddAsync(row, cancellationToken);
                }
                else
                {
                    preferenceRepository.Update(row);
                }
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);
            return await GetPreferencesAsync(userPublicId, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update notification preferences for {UserPublicId}", userPublicId);
            return Result<NotificationPreferencesDto>.Failure("Unable to update notification preferences.");
        }
    }

    private static string NormalizeFrequency(string? frequency)
    {
        var value = string.IsNullOrWhiteSpace(frequency) ? "Immediate" : frequency.Trim();
        return value switch
        {
            "Instant" => "Immediate",
            "Immediate" or "Hourly" or "Daily" => value,
            _ => "Immediate"
        };
    }
}
