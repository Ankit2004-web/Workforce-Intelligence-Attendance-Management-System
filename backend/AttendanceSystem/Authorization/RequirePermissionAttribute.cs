using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace AttendanceSystem.Authorization;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public sealed class RequirePermissionAttribute(string permission) : Attribute, IAuthorizationFilter
{
    public string Permission { get; } = permission;

    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.RequestServices.GetRequiredService<ICurrentUserService>();
        if (!user.IsAuthenticated)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        if (user.Roles.Any(static role =>
                role.Equals("Admin", StringComparison.OrdinalIgnoreCase)
                || role.Equals("HR", StringComparison.OrdinalIgnoreCase)))
        {
            return;
        }

        if (user.Roles.Any(static role => role.Equals("Manager", StringComparison.OrdinalIgnoreCase))
            && Permission is "employees:create" or "employees:read" or "employees:update"
                or "users:read" or "users:create" or "users:update")
        {
            return;
        }

        if (!user.Permissions.Contains(Permission, StringComparer.OrdinalIgnoreCase))
        {
            context.Result = new ForbidResult();
        }
    }
}
