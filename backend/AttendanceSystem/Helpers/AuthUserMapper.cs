using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Helpers;

internal static class AuthUserMapper
{
    private static readonly string[] RolePriority = ["admin", "hr", "manager", "employee"];

    public static IReadOnlyList<string> GetActiveRoles(User user)
    {
        return user.UserRoles
            .Where(ur => ur.IsActive && ur.Role.IsActive)
            .Select(ur => ur.Role.RoleName)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    public static IReadOnlyList<string> GetActiveRoleCodes(User user)
    {
        return user.UserRoles
            .Where(ur => ur.IsActive && ur.Role.IsActive)
            .Select(ur => ur.Role.RoleCode)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    public static string ResolvePrimaryRoleCode(IEnumerable<string> roleCodes)
    {
        var codes = roleCodes
            .Select(code => code.Trim().ToLowerInvariant())
            .Where(code => !string.IsNullOrEmpty(code))
            .Distinct()
            .ToList();

        return RolePriority.FirstOrDefault(priority => codes.Contains(priority))
            ?? codes.FirstOrDefault()
            ?? "employee";
    }

    public static IReadOnlyList<string> GetGrantedPermissions(User user)
    {
        return user.UserRoles
            .Where(ur => ur.IsActive && ur.Role.IsActive)
            .SelectMany(ur => ur.Role.RolePermissions)
            .Where(rp => rp.IsGranted)
            .Select(rp => $"{rp.Permission.Module.ModuleCode}:{rp.Permission.PermissionAction.ActionCode}")
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    public static AuthTokenContext ToTokenContext(User user)
    {
        return new AuthTokenContext
        {
            UserPublicId = user.PublicId,
            EmployeeCode = user.Employee?.EmployeeCode ?? string.Empty,
            Email = user.Email,
            FullName = user.FullName,
            Roles = GetActiveRoles(user),
            RoleCodes = GetActiveRoleCodes(user),
            Permissions = GetGrantedPermissions(user)
        };
    }

    public static LoginResponseDto ToLoginResponse(User user, AuthTokenPair tokens)
    {
        var roles = GetActiveRoles(user);
        var roleCodes = GetActiveRoleCodes(user);
        var permissions = GetGrantedPermissions(user);

        return new LoginResponseDto
        {
            UserPublicId = user.PublicId,
            FullName = user.FullName,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            EmployeeCode = user.Employee?.EmployeeCode,
            EmployeePublicId = user.Employee?.PublicId,
            Roles = roles,
            RoleCodes = roleCodes,
            PrimaryRoleCode = ResolvePrimaryRoleCode(roleCodes),
            Permissions = permissions,
            AccessToken = tokens.AccessToken,
            RefreshToken = tokens.RefreshToken,
            ExpiresAt = tokens.ExpiresAt,
            ProfilePictureUrl = user.ProfilePictureUrl
        };
    }

    public static CurrentUserDto ToCurrentUser(User user, IReadOnlyList<string>? permissions = null)
    {
        return new CurrentUserDto
        {
            UserPublicId = user.PublicId,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            FullName = user.FullName,
            Phone = user.Phone,
            EmployeeCode = user.Employee?.EmployeeCode,
            EmployeePublicId = user.Employee?.PublicId,
            DepartmentName = user.Employee?.Department?.DepartmentName,
            LocationName = user.Employee?.Location?.LocationName,
            Roles = GetActiveRoles(user),
            Permissions = permissions ?? GetGrantedPermissions(user),
            TimeZone = "Asia/Kolkata",
            ProfilePictureUrl = user.ProfilePictureUrl
        };
    }
}
