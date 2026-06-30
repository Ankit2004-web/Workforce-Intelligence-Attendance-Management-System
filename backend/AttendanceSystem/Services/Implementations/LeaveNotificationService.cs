using AttendanceSystem.Helpers.Notifications;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AttendanceSystem.Services.Implementations;

public class LeaveNotificationService(
    IEmployeeRepository employeeRepository,
    IUserRepository userRepository,
    INotificationRepository notificationRepository,
    IRepository<NotificationType> notificationTypeRepository,
    IEmailNotificationSender emailSender,
    ITeamsNotificationSender teamsSender,
    IUnitOfWork unitOfWork,
    IOptions<NotificationSettings> notificationOptions,
    ILogger<LeaveNotificationService> logger) : ILeaveNotificationService
{
    private const string LeavePendingTypeCode = "LEAVE_PENDING";

    public async Task NotifyManagerOfPendingLeaveAsync(
        LeaveRequest leaveRequest,
        Employee employee,
        LeaveType leaveType,
        CancellationToken cancellationToken = default)
    {
        var employeeWithManager = await employeeRepository.GetWithDetailsAsync(employee.Id, cancellationToken)
            ?? employee;

        if (employeeWithManager.ManagerId is null)
        {
            logger.LogWarning(
                "No reporting manager configured for employee {EmployeeCode}; skip leave alert.",
                employee.EmployeeCode);
            return;
        }

        var manager = await employeeRepository.GetWithDetailsAsync(
            employeeWithManager.ManagerId.Value,
            cancellationToken);

        if (manager?.UserId is null)
        {
            logger.LogWarning(
                "Manager for employee {EmployeeCode} has no linked user account; skip leave alert.",
                employee.EmployeeCode);
            return;
        }

        var managerUser = await userRepository.GetWithRolesAsync(manager.UserId.Value, cancellationToken);
        if (managerUser is null)
        {
            return;
        }

        var title = "New leave request pending approval";
        var message =
            $"{employee.FullName} ({employee.EmployeeCode}) submitted {leaveType.LeaveTypeName} "
            + $"from {leaveRequest.StartDate:dd-MMM-yyyy} to {leaveRequest.EndDate:dd-MMM-yyyy} "
            + $"({leaveRequest.TotalDays} day(s)). Reason: {leaveRequest.Reason ?? "Not provided"}.";

        var reviewUrl = $"{notificationOptions.Value.AppBaseUrl.TrimEnd('/')}/leave/approval";

        await CreateInAppNotificationAsync(
            managerUser.Id,
            title,
            message,
            reviewUrl,
            leaveRequest.Id,
            cancellationToken);

        var managerEmail = managerUser.Email ?? manager.Email;
        if (!string.IsNullOrWhiteSpace(managerEmail))
        {
            var htmlBody = $"""
                <p>{message}</p>
                <p><a href="{reviewUrl}">Review and approve in WFIMS</a></p>
                <p><em>Sent via WFIMS — compatible with Outlook and Gmail.</em></p>
                """;

            var emailResult = await emailSender.SendAsync(
                managerEmail,
                $"[WFIMS] Leave approval needed — {employee.FullName}",
                htmlBody,
                cancellationToken);

            logger.LogInformation("Leave email dispatch: {Detail}", emailResult.Detail);
        }

        var teamsResult = await teamsSender.SendAsync(title, message, reviewUrl, cancellationToken);
        logger.LogInformation("Leave Teams dispatch: {Detail}", teamsResult.Detail);
    }

    private async Task CreateInAppNotificationAsync(
        long recipientUserId,
        string title,
        string message,
        string moduleRoute,
        long leaveRequestId,
        CancellationToken cancellationToken)
    {
        var notificationType = await notificationTypeRepository.Query()
            .FirstOrDefaultAsync(nt => nt.TypeCode == LeavePendingTypeCode, cancellationToken);

        if (notificationType is null)
        {
            logger.LogWarning("Notification type {TypeCode} not found in database.", LeavePendingTypeCode);
            return;
        }

        var notification = new Notification
        {
            PublicId = Guid.NewGuid(),
            RecipientUserId = recipientUserId,
            NotificationTypeId = notificationType.Id,
            Title = title,
            Message = message,
            Channel = NotificationChannel.InApp,
            Status = NotificationDeliveryStatus.Unread,
            ModuleRoute = moduleRoute,
            RelatedEntityType = "LeaveRequest",
            RelatedEntityId = leaveRequestId,
            CreatedAt = DateTime.UtcNow,
        };

        await notificationRepository.AddAsync(notification, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
