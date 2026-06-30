namespace AttendanceSystem.DTOs.LeavePolicies;

public class LeavePolicyRuleDto
{
    public string LeaveTypeCode { get; set; } = string.Empty;

    public string LeaveTypeName { get; set; } = string.Empty;

    public decimal? MaxDaysPerYear { get; set; }

    public bool IsActive { get; set; }

    public int DisplayOrder { get; set; }
}

public class LeavePolicyDto
{
    public int PolicyVersion { get; set; }

    public decimal AnnualLeaveDays { get; set; }

    public decimal SickLeaveDays { get; set; }

    public decimal CarryForwardMaxDays { get; set; }

    public string? CarryForwardRules { get; set; }

    public int ApprovalLevels { get; set; }

    public string Status { get; set; } = string.Empty;

    public IReadOnlyList<LeavePolicyRuleDto> Rules { get; set; } = [];
}

public class UpdateLeavePolicyRuleDto
{
    public string LeaveTypeCode { get; set; } = string.Empty;

    public string LeaveTypeName { get; set; } = string.Empty;

    public decimal? MaxDaysPerYear { get; set; }

    public bool IsActive { get; set; } = true;

    public int DisplayOrder { get; set; }
}

public class UpdateLeavePolicyRulesDto
{
    public IReadOnlyList<UpdateLeavePolicyRuleDto> Rules { get; set; } = [];
}

public class UpdatePublishedLeavePolicyDto
{
    public decimal AnnualLeaveDays { get; set; }

    public decimal SickLeaveDays { get; set; }

    public decimal CarryForwardMaxDays { get; set; }

    public string? CarryForwardRules { get; set; }

    public int ApprovalLevels { get; set; }

    public IReadOnlyList<UpdateLeavePolicyRuleDto> Rules { get; set; } = [];
}
