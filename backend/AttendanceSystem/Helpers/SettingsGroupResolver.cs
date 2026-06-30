namespace AttendanceSystem.Helpers;

public static class SettingsGroupResolver
{
    private static readonly Dictionary<string, string> Aliases =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["attendance"] = "Attendance",
            ["security"] = "Security",
            ["notifications"] = "Notification",
            ["notification"] = "Notification",
            ["sso"] = "Integration",
            ["teams"] = "Integration",
            ["general"] = "General",
            ["integration"] = "Integration",
        };

    public static string ResolveDbGroup(string? group)
    {
        if (string.IsNullOrWhiteSpace(group))
        {
            return string.Empty;
        }

        var trimmed = group.Trim();
        return Aliases.TryGetValue(trimmed, out var resolved) ? resolved : trimmed;
    }

    public static bool IsIntegrationKeyGroup(string? group) =>
        string.Equals(group, "sso", StringComparison.OrdinalIgnoreCase)
        || string.Equals(group, "teams", StringComparison.OrdinalIgnoreCase);

    public static string? IntegrationSettingKey(string? group) =>
        string.Equals(group, "sso", StringComparison.OrdinalIgnoreCase) ? "Integration.SSO"
        : string.Equals(group, "teams", StringComparison.OrdinalIgnoreCase) ? "Integration.Teams"
        : null;
}
