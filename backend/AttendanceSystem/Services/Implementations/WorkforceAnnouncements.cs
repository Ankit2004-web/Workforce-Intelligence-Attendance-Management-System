using AttendanceSystem.Data;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Services.Implementations;

internal static class WorkforceAnnouncements
{
    public const string UserAddedTypeCode = "USER_ADDED";

    public static async Task NotifyUserAddedAsync(
        ApplicationDbContext database,
        User addedUser,
        string roleName,
        Guid? actorPublicId,
        CancellationToken cancellationToken)
    {
        var notificationType = await EnsureUserAddedTypeAsync(database, cancellationToken);
        var actorName = await ResolveActorNameAsync(database, actorPublicId, cancellationToken);
        var roleLabel = FormatRole(roleName);
        var title = "New user added";
        var message = $"{actorName} added {addedUser.FullName} ({addedUser.Username}) as {roleLabel}.";
        var now = DateTime.UtcNow;

        var recipientIds = await database.Users
            .Where(user => user.Status == UserStatus.Active)
            .Select(user => user.Id)
            .ToListAsync(cancellationToken);

        if (recipientIds.Count == 0)
        {
            return;
        }

        foreach (var recipientId in recipientIds)
        {
            database.Notifications.Add(new Notification
            {
                PublicId = Guid.NewGuid(),
                RecipientUserId = recipientId,
                NotificationTypeId = notificationType.Id,
                Title = title,
                Message = message,
                Channel = NotificationChannel.InApp,
                Status = NotificationDeliveryStatus.Unread,
                ModuleRoute = "/employees",
                RelatedEntityType = "User",
                RelatedEntityId = addedUser.Id,
                CreatedAt = now,
            });
        }

        await database.SaveChangesAsync(cancellationToken);
    }

    private static async Task<NotificationType> EnsureUserAddedTypeAsync(
        ApplicationDbContext database,
        CancellationToken cancellationToken)
    {
        var notificationType = await database.NotificationTypes
            .FirstOrDefaultAsync(type => type.TypeCode == UserAddedTypeCode, cancellationToken);

        if (notificationType is not null)
        {
            return notificationType;
        }

        notificationType = new NotificationType
        {
            TypeCode = UserAddedTypeCode,
            TypeName = "New User Added",
            Category = NotificationCategory.System,
            ModuleReference = "/employees",
            IsActive = true,
        };
        database.NotificationTypes.Add(notificationType);
        await database.SaveChangesAsync(cancellationToken);
        return notificationType;
    }

    private static async Task<string> ResolveActorNameAsync(
        ApplicationDbContext database,
        Guid? actorPublicId,
        CancellationToken cancellationToken)
    {
        if (actorPublicId is null)
        {
            return "A colleague";
        }

        var actor = await database.Users
            .FirstOrDefaultAsync(user => user.PublicId == actorPublicId.Value, cancellationToken);

        return string.IsNullOrWhiteSpace(actor?.FullName) ? "A colleague" : actor.FullName;
    }

    private static string FormatRole(string? roleName)
    {
        if (string.IsNullOrWhiteSpace(roleName))
        {
            return "Employee";
        }

        return roleName.Trim().ToLowerInvariant() switch
        {
            "admin" => "Admin",
            "hr" => "HR",
            "manager" => "Manager",
            "employee" => "Employee",
            _ => roleName.Trim(),
        };
    }
}
