namespace AttendanceSystem.Models.Common;

/// <summary>
/// User identity data used to build JWT access and refresh tokens.
/// Example: Raj Sharma, NWM-BLR-1001, raj.sharma@nmrk.com.
/// </summary>
public sealed class AuthTokenContext
{
    public Guid UserPublicId { get; init; }

    public string EmployeeCode { get; init; } = string.Empty;

    public string Email { get; init; } = string.Empty;

    public string FullName { get; init; } = string.Empty;

    public IReadOnlyList<string> Roles { get; init; } = [];

    public IReadOnlyList<string> RoleCodes { get; init; } = [];

    public IReadOnlyList<string> Permissions { get; init; } = [];
}
