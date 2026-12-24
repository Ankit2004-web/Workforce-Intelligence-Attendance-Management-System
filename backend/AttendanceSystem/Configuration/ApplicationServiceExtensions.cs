//Application layer :- Business Logic (Login,Attendence,Leave, etc.)
using AttendanceSystem.Middleware.Behaviors;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Services.Implementations;
using FluentValidation;
using MediatR;

namespace AttendanceSystem.Configuration;

public static class ApplicationServiceExtensions
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        var assembly = typeof(AssemblyReference).Assembly;//Gets the current assembly.

        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(assembly));//Scans the assembly and finds all:
        services.AddValidatorsFromAssembly(assembly);

        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));//runs loggin before and after the requests
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(TransactionBehavior<,>));

        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IGoogleSsoService, GoogleSsoService>();
        services.AddScoped<IMicrosoftSsoService, MicrosoftSsoService>();
        services.AddScoped<IEmployeeService, EmployeeService>();
        services.AddScoped<IAttendanceService, AttendanceService>();
        services.AddScoped<IAttendanceCorrectionService, AttendanceCorrectionService>();
        services.AddScoped<ILeaveService, LeaveService>();
        services.AddScoped<ILeaveEntitlementService, LeaveEntitlementService>();
        services.AddScoped<IShiftService, ShiftService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IPermissionService, PermissionService>();
        services.AddScoped<IReportService, ReportService>();
        services.AddScoped<IRoleService, RoleService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<ISettingsService, SettingsService>();
        services.AddScoped<ILeavePolicyService, LeavePolicyService>();
        services.AddScoped<ILeaveNotificationService, LeaveNotificationService>();
        services.AddScoped<IAuditService, AuditService>();

        return services;
    }
}
