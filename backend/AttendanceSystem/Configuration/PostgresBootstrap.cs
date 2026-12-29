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
        await SeedAsync(scope.ServiceProvider);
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

    private static async Task SeedAsync(IServiceProvider services)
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
        await SeedPortalUsersAsync(db, services.GetRequiredService<IPasswordHasher>(), now);
        await SeedLeaveBalancesAsync(db, now);
        await SeedShiftsAsync(db, now);
    }

    private static async Task SeedShiftsAsync(ApplicationDbContext db, DateTime now)
    {
        (string Code, string Name, TimeOnly Start, TimeOnly End, bool Overnight, string Color)[] catalog =
        [
            ("MORNING", "Morning Shift", new TimeOnly(9, 0), new TimeOnly(18, 0), false, "#1F6FEB"),
            ("EVENING", "Evening Shift", new TimeOnly(14, 0), new TimeOnly(23, 0), false, "#F59E0B"),
            ("NIGHT", "Night Shift", new TimeOnly(22, 0), new TimeOnly(7, 0), true, "#7C3AED"),
            ("GENERAL", "General Shift", new TimeOnly(10, 0), new TimeOnly(19, 0), false, "#0E9F6E"),
        ];

        var shifts = await db.Shifts.ToListAsync();
        foreach (var item in catalog)
        {
            if (shifts.Any(shift => shift.TemplateCode == item.Code))
            {
                continue;
            }

            var created = new Shift
            {
                PublicId = Guid.NewGuid(),
                TemplateCode = item.Code,
                TemplateName = item.Name,
                StartTime = item.Start,
                EndTime = item.End,
                BreakMinutes = 60,
                IsOvernight = item.Overnight,
                ColorHex = item.Color,
                IsActive = true,
                CreatedAt = now,
                RowVersion = [1],
            };
            db.Shifts.Add(created);
            shifts.Add(created);
        }

        await db.SaveChangesAsync();

        var yearStart = new DateOnly(now.Year, 1, 1);
        var yearEnd = new DateOnly(now.Year, 12, 31);
        var employees = await db.Employees.OrderBy(employee => employee.Id).ToListAsync();
        var assignedIds = (await db.ShiftAssignments
            .Where(assignment => assignment.IsActive
                && assignment.EffectiveFrom <= yearEnd
                && (assignment.EffectiveTo == null || assignment.EffectiveTo >= yearStart))
            .Select(assignment => assignment.EmployeeId)
            .ToListAsync()).ToHashSet();
        var adminId = await db.Users
            .Where(user => user.Username == "admin")
            .Select(user => (long?)user.Id)
            .FirstOrDefaultAsync();
        var rotation = new[] { "MORNING", "EVENING", "NIGHT", "GENERAL" };

        for (var index = 0; index < employees.Count; index++)
        {
            var employee = employees[index];
            var shift = shifts.First(item => item.TemplateCode == rotation[index % rotation.Length]);
            if (employee.WorkingShiftTemplateId is null)
            {
                employee.WorkingShiftTemplateId = shift.Id;
            }

            if (!assignedIds.Add(employee.Id))
            {
                continue;
            }

            db.ShiftAssignments.Add(new ShiftAssignment
            {
                PublicId = Guid.NewGuid(),
                EmployeeId = employee.Id,
                ShiftId = shift.Id,
                EffectiveFrom = yearStart,
                EffectiveTo = yearEnd,
                AssignedByUserId = adminId,
                IsActive = true,
                CreatedAt = now,
                RowVersion = [1],
            });
        }

        await db.SaveChangesAsync();
    }

    private static readonly (string Code, string Name, decimal Days)[] LeaveCatalog =
    [
        ("CASUAL", "Casual Leave", 9m),
        ("EARNED", "Earned Leave", 15m),
        ("SICK", "Sick Leave", 9m),
        ("FLOATER", "Floater Holiday", 2m),
        ("BEREAVEMENT", "Bereavement Leave", 5m),
        ("PATERNITY", "Paternity Leave", 5m),
        ("MATERNITY", "Maternity Leave", 5m),
    ];

    private static async Task SeedLeaveBalancesAsync(ApplicationDbContext db, DateTime now)
    {
        var existingTypes = await db.LeaveTypes.ToListAsync();
        foreach (var item in LeaveCatalog)
        {
            if (existingTypes.Any(type => type.LeaveTypeCode == item.Code))
            {
                continue;
            }

            var created = new LeaveType
            {
                LeaveTypeCode = item.Code,
                LeaveTypeName = item.Name,
                IsPaid = true,
                MaxDaysPerYear = item.Days,
                RequiresApproval = true,
                IsActive = true,
            };
            db.LeaveTypes.Add(created);
            existingTypes.Add(created);
        }

        await db.SaveChangesAsync();

        var year = now.Year;
        var employees = await db.Employees.Select(employee => new { employee.Id, employee.Gender }).ToListAsync();
        var existingBalances = await db.LeaveBalances
            .Where(balance => balance.BalanceYear == year)
            .Select(balance => new { balance.EmployeeId, balance.LeaveTypeId })
            .ToListAsync();
        var owned = existingBalances.Select(balance => (balance.EmployeeId, balance.LeaveTypeId)).ToHashSet();

        foreach (var employee in employees)
        {
            foreach (var type in existingTypes.Where(type => LeaveApplies(type.LeaveTypeCode, employee.Gender)))
            {
                if (!owned.Add((employee.Id, type.Id)))
                {
                    continue;
                }

                var days = LeaveCatalog.FirstOrDefault(item => item.Code == type.LeaveTypeCode).Days;
                db.LeaveBalances.Add(new LeaveBalance
                {
                    EmployeeId = employee.Id,
                    LeaveTypeId = type.Id,
                    BalanceYear = year,
                    EntitledDays = days == 0 ? type.MaxDaysPerYear ?? 0 : days,
                    UsedDays = 0,
                    PendingDays = 0,
                    CarriedForwardDays = 0,
                    UpdatedAt = now,
                    RowVersion = [1],
                });
            }
        }

        await db.SaveChangesAsync();
    }

    private static bool LeaveApplies(string leaveTypeCode, string? gender)
    {
        var isFemale = string.Equals(gender, "Female", StringComparison.OrdinalIgnoreCase);
        if (isFemale && leaveTypeCode == "PATERNITY")
        {
            return false;
        }

        return isFemale || leaveTypeCode != "MATERNITY";
    }

    private static readonly PortalAccount[] PortalUsers =
    [
        new("admin", "admin@wfims.local", "WFIMS", "Admin", RoleCodes.AdminPortal, "Admin@123", "ADM001", "Administrator"),
        new("hr", "hr@wfims.local", "HR", "User", RoleCodes.HrPortal, "Hr@123", "HR001", "HR"),
        new("manager", "manager@wfims.local", "Manager", "User", RoleCodes.ManagerPortal, "Manager@123", "MGR001", "Manager"),
        new("employee", "employee@wfims.local", "Employee", "User", RoleCodes.EmployeePortal, "Employee@123", "EMP001", "Employee"),
    ];

    private static async Task SeedPortalUsersAsync(ApplicationDbContext db, IPasswordHasher hasher, DateTime now)
    {
        var department = await db.Departments.OrderBy(item => item.Id).FirstAsync();
        var roles = await db.Roles.ToListAsync();
        var usernames = PortalUsers.Select(account => account.Username).ToArray();
        var emails = PortalUsers.Select(account => account.Email).ToArray();
        var users = await db.Users.Include(user => user.UserRoles).Where(user => usernames.Contains(user.Username)).ToListAsync();
        var employees = await db.Employees.Where(employee => emails.Contains(employee.Email)).ToListAsync();

        foreach (var account in PortalUsers)
        {
            var role = roles.First(item => item.RoleCode == account.RoleCode);
            var user = users.FirstOrDefault(item => item.Username == account.Username);
            if (user is null)
            {
                user = new User
                {
                    PublicId = Guid.NewGuid(),
                    Username = account.Username,
                    Email = account.Email,
                    PasswordHash = hasher.HashPassword(account.Password),
                    FirstName = account.FirstName,
                    LastName = account.LastName,
                    Status = UserStatus.Active,
                    CreatedAt = now,
                    RowVersion = [1],
                };
                user.UserRoles.Add(new UserRole
                {
                    RoleId = role.Id,
                    EffectiveFrom = DateOnly.FromDateTime(now),
                    IsActive = true,
                    AssignedAt = now,
                });
                db.Users.Add(user);
                await db.SaveChangesAsync();
            }
            else if (!hasher.VerifyPassword(account.Password, user.PasswordHash))
            {
                user.PasswordHash = hasher.HashPassword(account.Password);
                user.FailedLoginAttempts = 0;
                user.LockedUntil = null;
                user.Status = UserStatus.Active;
                if (!user.UserRoles.Any(userRole => userRole.IsActive && userRole.RoleId == role.Id))
                {
                    user.UserRoles.Add(new UserRole
                    {
                        RoleId = role.Id,
                        EffectiveFrom = DateOnly.FromDateTime(now),
                        IsActive = true,
                        AssignedAt = now,
                    });
                }
                await db.SaveChangesAsync();
            }

            if (employees.All(employee => !string.Equals(employee.Email, account.Email, StringComparison.OrdinalIgnoreCase)))
            {
                db.Employees.Add(new Employee
                {
                    PublicId = Guid.NewGuid(),
                    UserId = user.Id,
                    EmployeeCode = account.EmployeeCode,
                    FirstName = account.FirstName,
                    LastName = account.LastName,
                    Email = account.Email,
                    DepartmentId = department.Id,
                    JoiningDate = DateOnly.FromDateTime(now),
                    EmploymentStatus = EmploymentStatus.Active,
                    EmploymentType = EmploymentType.FullTime,
                    JobTitle = account.JobTitle,
                    CreatedAt = now,
                    RowVersion = [1],
                });
                await db.SaveChangesAsync();
            }
        }
    }

    private sealed record PortalAccount(
        string Username,
        string Email,
        string FirstName,
        string LastName,
        string RoleCode,
        string Password,
        string EmployeeCode,
        string JobTitle);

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
