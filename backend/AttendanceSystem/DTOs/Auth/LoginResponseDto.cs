namespace AttendanceSystem.DTOs.Auth;



/// <summary>

/// Authentication result returned after login or token refresh.

/// Example user: Raj Sharma (raj.sharma@nmrk.com), NWM-BLR-1001.

/// </summary>

public class LoginResponseDto

{

    public Guid UserPublicId { get; set; }



    public string FullName { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;



    public string? EmployeeCode { get; set; }

    public Guid? EmployeePublicId { get; set; }



    public IReadOnlyList<string> Roles { get; set; } = [];

    /// <summary>Active portal role codes from the database (e.g. admin, hr, manager, employee).</summary>
    public IReadOnlyList<string> RoleCodes { get; set; } = [];

    /// <summary>Highest-priority portal role used for dashboard routing.</summary>
    public string PrimaryRoleCode { get; set; } = "employee";

    public IReadOnlyList<string> Permissions { get; set; } = [];



    public string? AccessToken { get; set; }



    public string? RefreshToken { get; set; }



    public DateTime? ExpiresAt { get; set; }

    public string? ProfilePictureUrl { get; set; }

}


