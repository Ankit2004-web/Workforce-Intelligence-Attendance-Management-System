namespace AttendanceSystem.Services.Interfaces;

public interface ICurrentUserService
{
    Guid? UserId { get; }

    string? EmployeeCode { get; }

    string? Email { get; }

    IReadOnlyList<string> Roles { get; }

    IReadOnlyList<string> Permissions { get; }

    bool IsAuthenticated { get; }
}
