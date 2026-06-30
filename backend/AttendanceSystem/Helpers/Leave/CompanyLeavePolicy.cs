namespace AttendanceSystem.Helpers.Leave;

using AttendanceSystem.DTOs.Leave;

public sealed class LeaveTypePolicyRule
{
    public decimal MonthlyAccrual { get; init; }

    public decimal AnnualCap { get; init; }

    public decimal? MaxDaysPerSixMonths { get; init; }

    public bool UsesMonthlyAccrual => MonthlyAccrual > 0;
}

public static class CompanyLeavePolicy
{
    public static readonly IReadOnlyDictionary<string, LeaveTypePolicyRule> Rules =
        new Dictionary<string, LeaveTypePolicyRule>(StringComparer.OrdinalIgnoreCase)
        {
            ["CASUAL"] = new() { MonthlyAccrual = 0.75m, AnnualCap = 9m },
            ["EARNED"] = new() { MonthlyAccrual = 1.25m, AnnualCap = 15m },
            ["SICK"] = new() { MonthlyAccrual = 0.75m, AnnualCap = 9m },
            ["FLOATER"] = new() { AnnualCap = 2m, MaxDaysPerSixMonths = 1m },
            ["BEREAVEMENT"] = new() { AnnualCap = 5m },
            ["PATERNITY"] = new() { AnnualCap = 5m },
            ["MATERNITY"] = new() { AnnualCap = 5m },
        };

    public static bool IsFemaleGender(string? gender) =>
        string.Equals(gender?.Trim(), "Female", StringComparison.OrdinalIgnoreCase);

    /// <summary>Maps API / legacy codes to canonical policy codes.</summary>
    public static string? NormalizeLeaveTypeCode(string? code)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            return null;
        }

        var normalized = code.Trim().ToUpperInvariant();
        return normalized switch
        {
            "CL" or "CASUAL" or "PERSONAL" => "CASUAL",
            "EL" or "EARNED" or "ANNUAL" => "EARNED",
            "SL" or "SICK" => "SICK",
            "FH" or "FLOATER" or "FLOATER_HOLIDAY" => "FLOATER",
            "BL" or "BEREAVEMENT" => "BEREAVEMENT",
            "PL" or "PATERNITY" => "PATERNITY",
            "ML" or "MATERNITY" => "MATERNITY",
            _ when Rules.ContainsKey(normalized) => normalized,
            _ => null
        };
    }

    public static decimal GetAccruedEntitlement(string leaveTypeCode, DateOnly asOfDate)
    {
        var canonical = NormalizeLeaveTypeCode(leaveTypeCode);
        if (canonical is null || !Rules.TryGetValue(canonical, out var rule))
        {
            return 0;
        }

        if (rule.UsesMonthlyAccrual)
        {
            var accrued = rule.MonthlyAccrual * asOfDate.Month;
            return Math.Min(accrued, rule.AnnualCap);
        }

        return rule.AnnualCap;
    }

    public static string GetDisplayName(string canonicalCode) =>
        canonicalCode.ToUpperInvariant() switch
        {
            "CASUAL" => "Casual Leave",
            "EARNED" => "Earned Leave",
            "SICK" => "Sick Leave",
            "FLOATER" => "Floater Holiday",
            "BEREAVEMENT" => "Bereavement Leave",
            "PATERNITY" => "Paternity Leave",
            "MATERNITY" => "Maternity Leave",
            _ => canonicalCode
        };

    /// <summary>Returns alias codes that map to the canonical policy code.</summary>
    public static IReadOnlyList<string> GetAliasCodes(string canonicalCode) =>
        canonicalCode.ToUpperInvariant() switch
        {
            "CASUAL" => new[] { "CASUAL", "PERSONAL", "CL" },
            "EARNED" => new[] { "EARNED", "ANNUAL", "EL" },
            "SICK" => new[] { "SICK", "SL" },
            "FLOATER" => new[] { "FLOATER", "FH", "FLOATER_HOLIDAY" },
            "BEREAVEMENT" => new[] { "BEREAVEMENT", "BL" },
            "PATERNITY" => new[] { "PATERNITY", "PL" },
            "MATERNITY" => new[] { "MATERNITY", "ML" },
            _ => new[] { canonicalCode }
        };

    /// <summary>
    /// Balance lookup aliases for parental leave. Female maternity requests may draw from legacy paternity balances.
    /// </summary>
    public static IReadOnlyList<string> GetBalanceAliasCodes(string canonicalCode, string? gender)
    {
        var aliases = GetAliasCodes(canonicalCode).ToList();
        if (IsFemaleGender(gender)
            && (string.Equals(canonicalCode, "MATERNITY", StringComparison.OrdinalIgnoreCase)
                || string.Equals(canonicalCode, "PATERNITY", StringComparison.OrdinalIgnoreCase)))
        {
            aliases.AddRange(GetAliasCodes("MATERNITY"));
            aliases.AddRange(GetAliasCodes("PATERNITY"));
        }

        return aliases.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }

    public static IReadOnlyList<LeaveBalanceDto> ApplyGenderParentalLeave(
        IEnumerable<LeaveBalanceDto> balances,
        string? gender)
    {
        var isFemale = IsFemaleGender(gender);
        var hasMaternity = balances.Any(balance =>
            string.Equals(balance.LeaveTypeCode, "MATERNITY", StringComparison.OrdinalIgnoreCase));

        return balances
            .Select(balance =>
            {
                var code = balance.LeaveTypeCode.ToUpperInvariant();
                if (isFemale && code == "PATERNITY" && !hasMaternity)
                {
                    return new LeaveBalanceDto
                    {
                        LeaveTypeCode = "MATERNITY",
                        LeaveTypeName = GetDisplayName("MATERNITY"),
                        BalanceYear = balance.BalanceYear,
                        UsedDays = balance.UsedDays,
                        PendingDays = balance.PendingDays,
                        CarriedForwardDays = balance.CarriedForwardDays,
                        EntitledDays = balance.EntitledDays,
                        AvailableDays = balance.AvailableDays,
                    };
                }

                return balance;
            })
            .Where(balance =>
            {
                var code = balance.LeaveTypeCode.ToUpperInvariant();
                if (isFemale)
                {
                    return code != "PATERNITY";
                }

                return code != "MATERNITY";
            })
            .OrderBy(balance => balance.LeaveTypeName)
            .ToList();
    }

    /// <summary>True when the code is the preferred canonical type (not a legacy alias).</summary>
    public static bool IsCanonicalLeaveTypeCode(string? code)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            return false;
        }

        var canonical = NormalizeLeaveTypeCode(code);
        return canonical is not null
            && string.Equals(code.Trim(), canonical, StringComparison.OrdinalIgnoreCase);
    }
}
