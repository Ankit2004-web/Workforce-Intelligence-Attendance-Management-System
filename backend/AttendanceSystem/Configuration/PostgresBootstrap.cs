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

        await SeedAccessAsync(db, now);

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

    private static async Task SeedAccessAsync(ApplicationDbContext db, DateTime now)
    {
        if (!await db.Modules.AnyAsync())
        {
            db.Modules.AddRange(
                Module("dashboard", "Dashboard", 1),
                Module("employees", "Employee Management", 2),
                Module("attendance", "Attendance", 3),
                Module("leave", "Leave", 4),
                Module("notifications", "Notifications", 5),
                Module("reports", "Reports", 6),
                Module("users", "User Management", 7),
                Module("settings", "Settings", 8));
            await db.SaveChangesAsync();
        }

        if (!await db.PermissionActions.AnyAsync())
        {
            db.PermissionActions.AddRange(
                Action("create", "Create"),
                Action("read", "Read"),
                Action("update", "Update"),
                Action("delete", "Delete"),
                Action("approve", "Approve"),
                Action("export", "Export"));
            await db.SaveChangesAsync();
        }

        if (!await db.Permissions.AnyAsync())
        {
            var modules = await db.Modules.ToListAsync();
            var actions = await db.PermissionActions.ToListAsync();
            db.Permissions.AddRange(modules.SelectMany(module => actions.Select(action => new Permission
            {
                ModuleId = module.Id,
                PermissionActionId = action.Id,
            })));
            await db.SaveChangesAsync();
        }

        var permissions = await db.Permissions
            .Include(permission => permission.Module)
            .Include(permission => permission.PermissionAction)
            .ToListAsync();
        var roles = await db.Roles.Include(role => role.RolePermissions).ToListAsync();

        foreach (var role in roles.Where(role => role.RolePermissions.Count == 0))
        {
            var grants = GrantsFor(role.RoleCode);
            foreach (var permission in permissions)
            {
                var key = (permission.Module.ModuleCode, permission.PermissionAction.ActionCode);
                if (grants is null || grants.Contains(key))
                {
                    db.RolePermissions.Add(new RolePermission
                    {
                        RoleId = role.Id,
                        PermissionId = permission.Id,
                        IsGranted = true,
                        CreatedAt = now,
                    });
                }
            }
        }

        await db.SaveChangesAsync();
    }

    private static HashSet<(string Module, string Action)>? GrantsFor(string roleCode)
    {
        return roleCode switch
        {
            RoleCodes.AdminPortal => null,
            RoleCodes.EmployeePortal => EmployeeGrants,
            RoleCodes.ManagerPortal => ManagerGrants,
            RoleCodes.HrPortal => HrGrants,
            _ => EmployeeGrants,
        };
    }

    private static readonly HashSet<(string Module, string Action)> EmployeeGrants = new()
    {
        ("dashboard", "read"),
        ("employees", "read"),
        ("attendance", "read"),
        ("attendance", "create"),
        ("attendance", "update"),
        ("leave", "read"),
        ("leave", "create"),
        ("leave", "update"),
        ("notifications", "read"),
        ("settings", "read"),
        ("settings", "update"),
    };

    private static readonly HashSet<(string Module, string Action)> ManagerGrants = new()
    {
        ("dashboard", "read"), ("dashboard", "export"), ("dashboard", "update"),
        ("employees", "read"), ("employees", "export"), ("employees", "update"),
        ("notifications", "read"), ("notifications", "export"), ("notifications", "update"),
        ("settings", "read"), ("settings", "export"), ("settings", "update"),
        ("attendance", "read"), ("attendance", "create"), ("attendance", "update"), ("attendance", "approve"), ("attendance", "export"),
        ("leave", "read"), ("leave", "create"), ("leave", "update"), ("leave", "approve"),
        ("reports", "read"), ("reports", "export"),
    };

    private static readonly HashSet<(string Module, string Action)> HrGrants = new()
    {
        ("dashboard", "read"), ("dashboard", "export"), ("dashboard", "update"),
        ("notifications", "read"), ("notifications", "export"), ("notifications", "update"),
        ("settings", "read"), ("settings", "export"), ("settings", "update"),
        ("reports", "read"), ("reports", "export"), ("reports", "update"),
        ("employees", "read"), ("employees", "create"), ("employees", "update"), ("employees", "export"),
        ("attendance", "read"), ("attendance", "export"),
        ("leave", "read"), ("leave", "create"), ("leave", "update"), ("leave", "approve"), ("leave", "export"),
    };

    private static Module Module(string code, string name, int order)
    {
        return new Module
        {
            ModuleCode = code,
            ModuleName = name,
            DisplayOrder = order,
            IsActive = true,
        };
    }

    private static PermissionAction Action(string code, string name)
    {
        return new PermissionAction
        {
            ActionCode = code,
            ActionName = name,
        };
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
