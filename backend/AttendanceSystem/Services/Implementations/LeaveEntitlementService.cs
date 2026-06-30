using AttendanceSystem.Helpers.Leave;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Services.Implementations;

public class LeaveEntitlementService(ILeaveRequestRepository leaveRequestRepository) : ILeaveEntitlementService
{
    public decimal ComputeAvailableDays(
        string leaveTypeCode,
        LeaveBalance? balance,
        DateOnly asOfDate)
    {
        var canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(leaveTypeCode);
        if (canonical is null || !CompanyLeavePolicy.Rules.ContainsKey(canonical))
        {
            return balance?.AvailableDays ?? 0;
        }

        var accrued = CompanyLeavePolicy.GetAccruedEntitlement(canonical, asOfDate);
        var carried = balance?.CarriedForwardDays ?? 0;
        var used = balance?.UsedDays ?? 0;
        var pending = balance?.PendingDays ?? 0;

        return Math.Max(0, accrued + carried - used - pending);
    }

    public async Task<Result> ValidateRequestAsync(
        long employeeId,
        long leaveTypeId,
        string leaveTypeCode,
        DateOnly startDate,
        DateOnly endDate,
        decimal requestedDays,
        LeaveBalance? balance,
        CancellationToken cancellationToken = default)
    {
        var canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(leaveTypeCode);
        if (canonical is null)
        {
            return Result.Failure(
                "The selected leave type is not recognized. Please choose a valid leave type from the list.");
        }

        if (!CompanyLeavePolicy.Rules.TryGetValue(canonical, out var rule))
        {
            if (balance is not null && balance.AvailableDays < requestedDays)
            {
                return Result.Failure(
                    $"Insufficient leave balance. Available: {balance.AvailableDays:0.##} day(s), requested: {requestedDays:0.##} day(s).");
            }

            return Result.Success();
        }

        var displayName = CompanyLeavePolicy.GetDisplayName(canonical);
        var available = ComputeAvailableDays(leaveTypeCode, balance, startDate);

        if (requestedDays > available)
        {
            return Result.Failure(BuildInsufficientBalanceMessage(displayName, canonical, rule, available, requestedDays));
        }

        var yearRequests = await leaveRequestRepository.Query()
            .Include(l => l.LeaveType)
            .Where(l =>
                l.EmployeeId == employeeId
                && l.StartDate.Year == startDate.Year
                && (l.Status == LeaveRequestStatus.Pending || l.Status == LeaveRequestStatus.Approved))
            .ToListAsync(cancellationToken);

        var sameTypeYearDays = yearRequests
            .Where(l => CompanyLeavePolicy.NormalizeLeaveTypeCode(l.LeaveType.LeaveTypeCode) == canonical)
            .Sum(l => l.TotalDays);

        if (rule.AnnualCap > 0 && sameTypeYearDays + requestedDays > rule.AnnualCap)
        {
            var remaining = Math.Max(0, rule.AnnualCap - sameTypeYearDays);
            return Result.Failure(
                $"Your {displayName} request exceeds the annual limit under company policy ({rule.AnnualCap:0.##} day(s) per year). " +
                $"You have {remaining:0.##} day(s) remaining and requested {requestedDays:0.##} day(s). " +
                "Please adjust your dates or contact HR for guidance.");
        }

        if (canonical == "FLOATER" && rule.MaxDaysPerSixMonths is > 0)
        {
            var windowStart = startDate.AddMonths(-6);
            var daysInWindow = yearRequests
                .Where(l =>
                    CompanyLeavePolicy.NormalizeLeaveTypeCode(l.LeaveType.LeaveTypeCode) == "FLOATER"
                    && l.StartDate >= windowStart
                    && l.StartDate <= endDate)
                .Sum(l => l.TotalDays);

            if (daysInWindow + requestedDays > rule.MaxDaysPerSixMonths.Value)
            {
                return Result.Failure(
                    "Floater Holiday is limited to 1 day within any 6-month period under company policy. " +
                    "You have already used or requested floater leave in this window. " +
                    "Please choose different dates or select another leave type.");
            }
        }

        return Result.Success();
    }

    private static string BuildInsufficientBalanceMessage(
        string displayName,
        string canonical,
        LeaveTypePolicyRule rule,
        decimal available,
        decimal requested)
    {
        if (rule.UsesMonthlyAccrual)
        {
            return
                $"Your {displayName} request cannot be submitted because it exceeds your available balance. " +
                $"Under company policy, {displayName} accrues at {rule.MonthlyAccrual:0.##} day(s) per month (up to {rule.AnnualCap:0.##} days per year). " +
                $"You currently have {available:0.##} day(s) available and requested {requested:0.##} day(s). " +
                "Please reduce the number of days or choose another leave type.";
        }

        if (canonical == "FLOATER")
        {
            return
                $"Your Floater Holiday request exceeds the available balance. " +
                $"Company policy allows {rule.AnnualCap:0.##} day(s) per year, with a maximum of {rule.MaxDaysPerSixMonths:0.##} day(s) in any 6-month period. " +
                $"You have {available:0.##} day(s) available and requested {requested:0.##} day(s).";
        }

        return
            $"Your {displayName} request exceeds the available balance under company policy ({rule.AnnualCap:0.##} day(s) per year). " +
            $"You have {available:0.##} day(s) available and requested {requested:0.##} day(s). " +
            "Please adjust your request or contact HR if you need support.";
    }
}
