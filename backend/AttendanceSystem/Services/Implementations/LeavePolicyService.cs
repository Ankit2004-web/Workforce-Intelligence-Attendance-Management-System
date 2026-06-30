using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.LeavePolicies;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class LeavePolicyService(
    IRepository<LeavePolicy> leavePolicyRepository,
    IRepository<LeavePolicyRule> leavePolicyRuleRepository,
    IUnitOfWork unitOfWork,
    ILogger<LeavePolicyService> logger) : ILeavePolicyService
{
    public async Task<Result<LeavePolicyDto>> GetPublishedPolicyAsync(
        CancellationToken cancellationToken = default)
    {
        try
        {
            var policy = await leavePolicyRepository.Query()
                .Include(p => p.Rules)
                .Where(p => p.Status == "Published")
                .OrderByDescending(p => p.PolicyVersion)
                .FirstOrDefaultAsync(cancellationToken);

            if (policy is null)
            {
                return Result<LeavePolicyDto>.Failure("No published leave policy found.");
            }

            return Result<LeavePolicyDto>.Success(ToDto(policy));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load published leave policy");
            return Result<LeavePolicyDto>.Failure("Unable to retrieve leave policy.");
        }
    }

    public async Task<Result<LeavePolicyDto>> UpdatePolicyRulesAsync(
        UpdateLeavePolicyRulesDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var policy = await leavePolicyRepository.Query()
                .Include(p => p.Rules)
                .Where(p => p.Status == "Published")
                .OrderByDescending(p => p.PolicyVersion)
                .FirstOrDefaultAsync(cancellationToken);

            if (policy is null)
            {
                return Result<LeavePolicyDto>.Failure("No published leave policy found.");
            }

            foreach (var ruleDto in request.Rules)
            {
                var existing = policy.Rules.FirstOrDefault(r =>
                    string.Equals(r.LeaveTypeCode, ruleDto.LeaveTypeCode, StringComparison.OrdinalIgnoreCase));

                if (existing is not null)
                {
                    existing.LeaveTypeName = ruleDto.LeaveTypeName.Trim();
                    existing.MaxDaysPerYear = ruleDto.MaxDaysPerYear;
                    existing.IsActive = ruleDto.IsActive;
                    existing.DisplayOrder = ruleDto.DisplayOrder;
                    leavePolicyRuleRepository.Update(existing);
                }
                else
                {
                    var newRule = new LeavePolicyRule
                    {
                        LeavePolicyId = policy.Id,
                        LeaveTypeCode = ruleDto.LeaveTypeCode.Trim(),
                        LeaveTypeName = ruleDto.LeaveTypeName.Trim(),
                        MaxDaysPerYear = ruleDto.MaxDaysPerYear,
                        IsActive = ruleDto.IsActive,
                        DisplayOrder = ruleDto.DisplayOrder
                    };
                    await leavePolicyRuleRepository.AddAsync(newRule, cancellationToken);
                    policy.Rules.Add(newRule);
                }
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);

            var reloaded = await leavePolicyRepository.Query()
                .Include(p => p.Rules)
                .FirstAsync(p => p.Id == policy.Id, cancellationToken);

            logger.LogInformation("Updated leave policy rules for version {Version}", policy.PolicyVersion);
            return Result<LeavePolicyDto>.Success(ToDto(reloaded));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update leave policy rules");
            return Result<LeavePolicyDto>.Failure("Unable to update leave policy rules.");
        }
    }

    public async Task<Result<LeavePolicyDto>> UpdatePublishedPolicyAsync(
        UpdatePublishedLeavePolicyDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var policy = await leavePolicyRepository.Query()
                .Include(p => p.Rules)
                .Where(p => p.Status == "Published")
                .OrderByDescending(p => p.PolicyVersion)
                .FirstOrDefaultAsync(cancellationToken);

            if (policy is null)
            {
                return Result<LeavePolicyDto>.Failure("No published leave policy found.");
            }

            policy.AnnualLeaveDays = request.AnnualLeaveDays;
            policy.SickLeaveDays = request.SickLeaveDays;
            policy.CarryForwardMaxDays = request.CarryForwardMaxDays;
            policy.CarryForwardRules = request.CarryForwardRules?.Trim();
            policy.ApprovalLevels = request.ApprovalLevels;
            leavePolicyRepository.Update(policy);

            foreach (var ruleDto in request.Rules)
            {
                var existing = policy.Rules.FirstOrDefault(r =>
                    string.Equals(r.LeaveTypeCode, ruleDto.LeaveTypeCode, StringComparison.OrdinalIgnoreCase));

                if (existing is not null)
                {
                    existing.LeaveTypeName = ruleDto.LeaveTypeName.Trim();
                    existing.MaxDaysPerYear = ruleDto.MaxDaysPerYear;
                    existing.IsActive = ruleDto.IsActive;
                    existing.DisplayOrder = ruleDto.DisplayOrder;
                    leavePolicyRuleRepository.Update(existing);
                }
                else
                {
                    var newRule = new LeavePolicyRule
                    {
                        LeavePolicyId = policy.Id,
                        LeaveTypeCode = ruleDto.LeaveTypeCode.Trim(),
                        LeaveTypeName = ruleDto.LeaveTypeName.Trim(),
                        MaxDaysPerYear = ruleDto.MaxDaysPerYear,
                        IsActive = ruleDto.IsActive,
                        DisplayOrder = ruleDto.DisplayOrder
                    };
                    await leavePolicyRuleRepository.AddAsync(newRule, cancellationToken);
                    policy.Rules.Add(newRule);
                }
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);

            var reloaded = await leavePolicyRepository.Query()
                .Include(p => p.Rules)
                .FirstAsync(p => p.Id == policy.Id, cancellationToken);

            logger.LogInformation("Updated published leave policy version {Version}", policy.PolicyVersion);
            return Result<LeavePolicyDto>.Success(ToDto(reloaded));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update published leave policy");
            return Result<LeavePolicyDto>.Failure("Unable to update leave policy.");
        }
    }

    private static LeavePolicyDto ToDto(LeavePolicy policy)
    {
        return new LeavePolicyDto
        {
            PolicyVersion = policy.PolicyVersion,
            AnnualLeaveDays = policy.AnnualLeaveDays,
            SickLeaveDays = policy.SickLeaveDays,
            CarryForwardMaxDays = policy.CarryForwardMaxDays,
            CarryForwardRules = policy.CarryForwardRules,
            ApprovalLevels = policy.ApprovalLevels,
            Status = policy.Status,
            Rules = policy.Rules
                .OrderBy(r => r.DisplayOrder)
                .Select(r => new LeavePolicyRuleDto
                {
                    LeaveTypeCode = r.LeaveTypeCode,
                    LeaveTypeName = r.LeaveTypeName,
                    MaxDaysPerYear = r.MaxDaysPerYear,
                    IsActive = r.IsActive,
                    DisplayOrder = r.DisplayOrder
                })
                .ToList()
        };
    }
}
