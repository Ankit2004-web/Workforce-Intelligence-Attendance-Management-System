using System.Security.Claims;
using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Services.Interfaces;
using Microsoft.AspNetCore.Http;

namespace AttendanceSystem.Helpers.Identity;

public sealed class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private ClaimsPrincipal? Principal => httpContextAccessor.HttpContext?.User;

    public Guid? UserId
    {
        get
        {
            var userIdValue = Principal?.FindFirstValue(AuthClaimTypes.UserId)
                ?? Principal?.FindFirstValue(ClaimTypes.NameIdentifier);

            return Guid.TryParse(userIdValue, out var userId) ? userId : null;
        }
    }

    public string? EmployeeCode => Principal?.FindFirstValue(AuthClaimTypes.EmployeeCode);

    public string? Email => Principal?.FindFirstValue(ClaimTypes.Email);

    public IReadOnlyList<string> Roles =>
        Principal?.FindAll(ClaimTypes.Role).Select(c => c.Value).Distinct(StringComparer.OrdinalIgnoreCase).ToList()
        ?? [];

    public IReadOnlyList<string> Permissions =>
        Principal?.FindAll(AuthClaimTypes.Permission).Select(c => c.Value).Distinct(StringComparer.OrdinalIgnoreCase).ToList()
        ?? [];

    public bool IsAuthenticated => Principal?.Identity?.IsAuthenticated == true;
}
