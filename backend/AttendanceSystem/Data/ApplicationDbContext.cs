using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>(); // shows users table.

    public DbSet<Role> Roles => Set<Role>();

    public DbSet<Module> Modules => Set<Module>();

    public DbSet<PermissionAction> PermissionActions => Set<PermissionAction>();

    public DbSet<Permission> Permissions => Set<Permission>();

    public DbSet<UserRole> UserRoles => Set<UserRole>();

    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();

    public DbSet<Department> Departments => Set<Department>();

    public DbSet<Location> Locations => Set<Location>();

    public DbSet<Employee> Employees => Set<Employee>();

    public DbSet<Shift> Shifts => Set<Shift>();

    public DbSet<ShiftAssignment> ShiftAssignments => Set<ShiftAssignment>();

    public DbSet<Attendance> AttendanceRecords => Set<Attendance>();

    public DbSet<AttendanceEvent> AttendanceEvents => Set<AttendanceEvent>();

    public DbSet<AttendanceCorrection> AttendanceCorrections => Set<AttendanceCorrection>();

    public DbSet<LeaveType> LeaveTypes => Set<LeaveType>();

    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();

    public DbSet<LeaveApprovalStep> LeaveApprovalSteps => Set<LeaveApprovalStep>();

    public DbSet<LeaveBalance> LeaveBalances => Set<LeaveBalance>();

    public DbSet<LeavePolicy> LeavePolicies => Set<LeavePolicy>();

    public DbSet<LeavePolicyRule> LeavePolicyRules => Set<LeavePolicyRule>();

    public DbSet<NotificationType> NotificationTypes => Set<NotificationType>();

    public DbSet<Notification> Notifications => Set<Notification>();

    public DbSet<UserNotificationPreference> UserNotificationPreferences => Set<UserNotificationPreference>();

    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) //Runs when Entity Framework creates database models.
    {
        modelBuilder.ApplyDefaultSchema();
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly); //Automatically finds all configuration classes.
        if (Database.IsNpgsql())
        {
            PostgresModelFixup.Apply(modelBuilder);
        }

        base.OnModelCreating(modelBuilder);//Calls the parent EF Core configuration.
    }

    public override int SaveChanges()
    {
        StampPostgresRowVersions();
        return base.SaveChanges();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        StampPostgresRowVersions();
        return base.SaveChangesAsync(cancellationToken);
    }

    private void StampPostgresRowVersions()
    {
        if (!Database.IsNpgsql())
        {
            return;
        }

        foreach (var entry in ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Added
                && (entry.Entity.RowVersion is null || entry.Entity.RowVersion.Length == 0))
            {
                entry.Entity.RowVersion = [1];
            }
        }
    }
}
