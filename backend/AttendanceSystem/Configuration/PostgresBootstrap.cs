using AttendanceSystem.Data;
using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Configuration;

public static class PostgresBootstrap
{
    public static async Task EnsureReadyAsync(IServiceProvider services, IConfiguration configuration)
    {
        var connection = configuration.GetConnectionString("DefaultConnection") ?? string.Empty;
        if (!IsPostgres(connection))
        {
            return;
        }

        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        await db.Database.EnsureCreatedAsync();
        await AlignTimestampColumnsAsync(db);
        await SeedAsync(scope.ServiceProvider, configuration);
    }

    private static async Task AlignTimestampColumnsAsync(ApplicationDbContext db)
    {
        await db.Database.ExecuteSqlRawAsync(
            """
            DO $$
            DECLARE column_row record;
            BEGIN
                FOR column_row IN
                    SELECT table_schema, table_name, column_name
                    FROM information_schema.columns
                    WHERE table_schema = 'dbo'
                      AND data_type = 'timestamp without time zone'
                LOOP
                    EXECUTE format(
                        'ALTER TABLE %I.%I ALTER COLUMN %I TYPE timestamp with time zone USING %I AT TIME ZONE ''UTC''',
                        column_row.table_schema,
                        column_row.table_name,
                        column_row.column_name,
                        column_row.column_name);
                END LOOP;
            END $$;
            """);
    }

    private static async Task SeedAsync(IServiceProvider services, IConfiguration configuration)
    {
        var db = services.GetRequiredService<ApplicationDbContext>();
        var now = DateTime.UtcNow;

        if (!await db.Roles.AnyAsync())
        {
            db.Roles.AddRange(
                Role(RoleCodes.AdminPortal, "Administrator", now),
                Role(RoleCodes.HrPortal, "Human Resources", now),
                Role(RoleCodes.ManagerPortal, "Manager", now),
                Role(RoleCodes.EmployeePortal, "Employee", now));
            await db.SaveChangesAsync();
        }

        if (!await db.Departments.AnyAsync())
        {
            db.Departments.Add(new Department
            {
                PublicId = Guid.NewGuid(),
                DepartmentCode = "GEN",
                DepartmentName = "General",
                IsActive = true,
                CreatedAt = now,
                RowVersion = [1],
            });
            await db.SaveChangesAsync();
        }

        var password = configuration["Bootstrap:AdminPassword"];
        if (string.IsNullOrWhiteSpace(password) || await db.Users.AnyAsync())
        {
            return;
        }

        var adminRole = await db.Roles.FirstAsync(role => role.RoleCode == RoleCodes.AdminPortal);
        var hasher = services.GetRequiredService<IPasswordHasher>();
        var admin = new User
        {
            PublicId = Guid.NewGuid(),
            Username = "admin",
            Email = "admin@wfims.local",
            PasswordHash = hasher.HashPassword(password),
            FirstName = "WFIMS",
            LastName = "Admin",
            Status = UserStatus.Active,
            CreatedAt = now,
            RowVersion = [1],
        };
        admin.UserRoles.Add(new UserRole
        {
            RoleId = adminRole.Id,
            EffectiveFrom = DateOnly.FromDateTime(now),
            IsActive = true,
            AssignedAt = now,
        });
        db.Users.Add(admin);
        await db.SaveChangesAsync();
    }

    private static Role Role(string code, string name, DateTime createdAt)
    {
        return new Role
        {
            PublicId = Guid.NewGuid(),
            RoleCode = code,
            RoleName = name,
            IsSystemRole = true,
            IsActive = true,
            CreatedAt = createdAt,
            RowVersion = [1],
        };
    }

    private static bool IsPostgres(string connection)
    {
        return connection.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
            || connection.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase)
            || connection.Contains("Host=", StringComparison.OrdinalIgnoreCase);
    }
}
