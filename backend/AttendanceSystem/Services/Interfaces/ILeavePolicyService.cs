using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.LeavePolicies;

namespace AttendanceSystem.Services.Interfaces;

public interface ILeavePolicyService
{
    Task<Result<LeavePolicyDto>> GetPublishedPolicyAsync(CancellationToken cancellationToken = default);

    Task<Result<LeavePolicyDto>> UpdatePolicyRulesAsync(
        UpdateLeavePolicyRulesDto request,
        CancellationToken cancellationToken = default);

    Task<Result<LeavePolicyDto>> UpdatePublishedPolicyAsync(
        UpdatePublishedLeavePolicyDto request,
        CancellationToken cancellationToken = default);
}
