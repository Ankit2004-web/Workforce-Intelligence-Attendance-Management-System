//Infrastructure layer :- Database,JWT<Password Hashing etc.)

using AttendanceSystem.Data;
using AttendanceSystem.Helpers.Notifications;
using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Helpers.Identity;
using AttendanceSystem.Helpers.Identity.Models;
using AttendanceSystem.Repositories.Implementations;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Configuration;

public static class InfrastructureServiceExtensions
{
    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' was not found.");

        if (IsPostgres(connectionString))
        {
            var postgresConnection = PostgresConnectionStrings.Normalize(connectionString);
            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseNpgsql(postgresConnection, postgres => postgres.EnableRetryOnFailure(maxRetryCount: 3)));
        }
        else
        {
            services.AddDbContext<ApplicationDbContext>(options =>  //Registering the database Context.
                options.UseSqlServer( // USE SQL server as database.
                    connectionString,//Reads connection string from.
                    sql =>
                    {
                        sql.MigrationsHistoryTable("__EFMigrationsHistory", DatabaseSchema.Name);//EF Core keeps track of migrations.
                        sql.EnableRetryOnFailure(maxRetryCount: 3);
                    }));
        }

        services.Configure<JwtSettings>(configuration.GetSection(JwtSettings.SectionName));
        services.Configure<GoogleSsoSettings>(configuration.GetSection(GoogleSsoSettings.SectionName));
        services.Configure<MicrosoftSsoSettings>(configuration.GetSection(MicrosoftSsoSettings.SectionName));
        services.Configure<NotificationSettings>(configuration.GetSection(NotificationSettings.SectionName));

        services.AddHttpClient();
        services.AddScoped<IEmailNotificationSender, EmailNotificationSender>();
        services.AddScoped<ITeamsNotificationSender, TeamsNotificationSender>();

        services.AddHttpContextAccessor();// allow services to access the current request.
        services.AddScoped<IPasswordHasher, PasswordHasher>();
        services.AddScoped<ITokenService, JwtTokenService>();
        services.AddScoped<ICurrentUserService, CurrentUserService>();

        services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
        services.AddScoped<IUnitOfWork, UnitOfWork>();// groups multiple database operations into one transaction.

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();
        services.AddScoped<IPermissionRepository, PermissionRepository>();
        services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        services.AddScoped<IDepartmentRepository, DepartmentRepository>();
        services.AddScoped<IAttendanceRepository, AttendanceRepository>();
        services.AddScoped<ILeaveRequestRepository, LeaveRequestRepository>();
        services.AddScoped<ILeaveBalanceRepository, LeaveBalanceRepository>();
        services.AddScoped<IShiftRepository, ShiftRepository>();
        services.AddScoped<INotificationRepository, NotificationRepository>();
        services.AddScoped<IAuditLogRepository, AuditLogRepository>();
        services.AddScoped<ISystemSettingRepository, SystemSettingRepository>();

        return services;
    }

    private static bool IsPostgres(string connectionString)
    {
        return connectionString.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
            || connectionString.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase)
            || connectionString.Contains("Host=", StringComparison.OrdinalIgnoreCase);
    }
}
