using AttendanceSystem.Data;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace AttendanceSystem.Configuration;

/// <summary>
/// Keeps local demo account passwords in sync during development.
/// </summary>
public static class DemoAccountPasswordSync
{
    private static readonly (string Username, string Password)[] DemoAccounts =
    [
        ("abiswas", "Admin@123"),
        ("admin", "Admin@123"),
        ("psharma", "Hr@123"),
        ("hr", "Hr@123"),
        ("ngupta", "Manager@123"),
        ("ankush", "Manager@123"),
        ("manager", "Manager@123"),
        ("niraj", "Employee@123"),
        ("employee", "Employee@123"),
        ("rmehta", "Employee@123"),
    ];

    public static async Task SyncIfLocalDatabaseAsync(
        IServiceProvider services,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        var connection = configuration.GetConnectionString("DefaultConnection") ?? string.Empty;
        if (!connection.Contains("localdb", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        await SyncAsync(services, cancellationToken);
    }

    public static async Task SyncAsync(IServiceProvider services, CancellationToken cancellationToken = default)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();

        var usernames = DemoAccounts.Select(account => account.Username).ToList();
        var users = await db.Users
            .Where(user => usernames.Contains(user.Username))
            .ToListAsync(cancellationToken);

        var changed = false;
        foreach (var (username, password) in DemoAccounts)
        {
            var user = users.FirstOrDefault(entry => entry.Username == username);
            if (user is null)
            {
                continue;
            }

            if (passwordHasher.VerifyPassword(password, user.PasswordHash))
            {
                continue;
            }

            user.PasswordHash = passwordHasher.HashPassword(password);
            user.FailedLoginAttempts = 0;
            user.LockedUntil = null;
            user.Status = UserStatus.Active;
            changed = true;
        }

        if (changed)
        {
            await db.SaveChangesAsync(cancellationToken);
        }
    }
}
