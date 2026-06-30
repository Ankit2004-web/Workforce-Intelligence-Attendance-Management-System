namespace AttendanceSystem.Helpers.Constants;

/// <summary>
/// JWT and claims principal claim type identifiers for Newmark WFIMS authentication.
/// </summary>
public static class AuthClaimTypes
{
    public const string UserId = "user_id";

    public const string EmployeeCode = "employee_code";

    public const string FullName = "full_name";

    public const string Permission = "permission";

    public const string TokenType = "token_type";

    public const string RefreshTokenType = "refresh";
}
