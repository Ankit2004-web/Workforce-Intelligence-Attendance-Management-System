using AttendanceSystem.Configuration;
using AttendanceSystem.Data;
using AttendanceSystem.Helpers.Leave;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.DTOs.Leave;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class LeaveService(
    IEmployeeRepository employeeRepository,
    ILeaveRequestRepository leaveRequestRepository,
    ILeaveBalanceRepository leaveBalanceRepository,
    IRepository<LeaveType> leaveTypeRepository,
    IUserRepository userRepository,
    ILeaveNotificationService leaveNotificationService,
    ILeaveEntitlementService leaveEntitlementService,
    IUnitOfWork unitOfWork,
    ApplicationDbContext database,
    ILogger<LeaveService> logger) : ILeaveService
{
    public async Task<Result<LeaveRequestDto>> CreateLeaveRequestAsync(
        CreateLeaveRequestDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await WorkforceContinuity.EnsureAsync(database, DateTime.UtcNow, cancellationToken);
            var employee = await employeeRepository.GetByPublicIdAsync(request.EmployeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<LeaveRequestDto>.Failure(
                    "Employee not found. Example: NWM-MUM-1003 (Priya Sharma).");
            }

            var leaveType = await ResolveLeaveTypeAsync(request.LeaveTypeCode, cancellationToken);
            if (leaveType is null)
            {
                return Result<LeaveRequestDto>.Failure(
                    $"Leave type '{request.LeaveTypeCode}' is not configured. Please contact HR.");
            }

            var totalDays = request.EndDate.DayNumber - request.StartDate.DayNumber + 1;
            if (totalDays <= 0)
            {
                return Result<LeaveRequestDto>.Failure("Leave end date must be on or after start date.");
            }

            var balanceYear = request.StartDate.Year;
            var balance = await GetCanonicalBalanceRecordAsync(
                employee.Id,
                leaveType.LeaveTypeCode,
                balanceYear,
                employee.Gender,
                cancellationToken);
            var mergedBalance = await BuildMergedCanonicalBalanceAsync(
                employee.Id,
                leaveType.LeaveTypeCode,
                balanceYear,
                employee.Gender,
                cancellationToken);

            var policyValidation = await leaveEntitlementService.ValidateRequestAsync(
                employee.Id,
                leaveType.Id,
                leaveType.LeaveTypeCode,
                request.StartDate,
                request.EndDate,
                totalDays,
                mergedBalance,
                cancellationToken);

            if (!policyValidation.IsSuccess)
            {
                return Result<LeaveRequestDto>.Failure(policyValidation.Error!);
            }

            var leaveRequest = new LeaveRequest
            {
                PublicId = Guid.NewGuid(),
                EmployeeId = employee.Id,
                LeaveTypeId = leaveType.Id,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                TotalDays = totalDays,
                Reason = request.Reason,
                Status = LeaveRequestStatus.Pending,
                SubmittedAt = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            };

            await leaveRequestRepository.AddAsync(leaveRequest, cancellationToken);

            if (balance is not null)
            {
                balance.PendingDays += totalDays;
                balance.UpdatedAt = DateTime.UtcNow;
                leaveBalanceRepository.Update(balance);
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);

            var created = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                .Include(l => l.LeaveType)
                .Include(l => l.ApprovedByUser)
                .FirstAsync(l => l.Id == leaveRequest.Id, cancellationToken);

            logger.LogInformation(
                "Leave request created for {EmployeeCode}: {LeaveType} {StartDate}-{EndDate}",
                employee.EmployeeCode,
                leaveType.LeaveTypeCode,
                request.StartDate,
                request.EndDate);

            await leaveNotificationService.NotifyManagerOfPendingLeaveAsync(
                leaveRequest,
                employee,
                leaveType,
                cancellationToken);

            return Result<LeaveRequestDto>.Success(DtoMappers.ToDto(created));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create leave request for {EmployeePublicId}", request.EmployeePublicId);
            return Result<LeaveRequestDto>.Failure("Unable to submit leave request.");
        }
    }

    public async Task<Result<IReadOnlyList<LeaveRequestDto>>> GetLeaveRequestsAsync(
        Guid employeePublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(employeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<IReadOnlyList<LeaveRequestDto>>.Failure("Employee not found.");
            }

            var requests = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                    .ThenInclude(e => e!.Department)
                .Include(l => l.LeaveType)
                .Include(l => l.ApprovedByUser)
                .Where(l => l.EmployeeId == employee.Id)
                .OrderByDescending(l => l.SubmittedAt)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<LeaveRequestDto>>.Success(
                requests.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to get leave requests for {EmployeePublicId}", employeePublicId);
            return Result<IReadOnlyList<LeaveRequestDto>>.Failure("Unable to retrieve leave requests.");
        }
    }

    public async Task<Result<IReadOnlyList<LeaveBalanceDto>>> GetLeaveBalanceAsync(
        Guid employeePublicId,
        int? balanceYear,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(employeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<IReadOnlyList<LeaveBalanceDto>>.Failure("Employee not found.");
            }

            var year = balanceYear ?? DateTime.UtcNow.Year;
            await WorkforceContinuity.EnsureAsync(database, DateTime.UtcNow, cancellationToken);
            var balances = await leaveBalanceRepository.Query()
                .Include(b => b.LeaveType)
                .Where(b => b.EmployeeId == employee.Id && b.BalanceYear == year)
                .ToListAsync(cancellationToken);

            var asOfDate = DateOnly.FromDateTime(DateTime.UtcNow);
            var consolidated = balances
                .Select(balance => new
                {
                    Balance = balance,
                    Canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(balance.LeaveType.LeaveTypeCode),
                })
                .Where(item => item.Canonical is not null)
                .GroupBy(item => item.Canonical!, StringComparer.OrdinalIgnoreCase)
                .Select(group =>
                {
                    var canonical = group.Key;
                    var merged = MergeBalances(group.Select(item => item.Balance).ToList());
                    return new LeaveBalanceDto
                    {
                        LeaveTypeCode = canonical,
                        LeaveTypeName = CompanyLeavePolicy.GetDisplayName(canonical),
                        BalanceYear = year,
                        UsedDays = merged.UsedDays,
                        PendingDays = merged.PendingDays,
                        CarriedForwardDays = merged.CarriedForwardDays,
                        EntitledDays = CompanyLeavePolicy.GetAccruedEntitlement(canonical, asOfDate),
                        AvailableDays = leaveEntitlementService.ComputeAvailableDays(canonical, merged, asOfDate),
                    };
                })
                .OrderBy(dto => dto.LeaveTypeName)
                .ToList();

            var otherBalances = balances
                .Where(balance => CompanyLeavePolicy.NormalizeLeaveTypeCode(balance.LeaveType.LeaveTypeCode) is null)
                .Select(balance =>
                {
                    var dto = DtoMappers.ToDto(balance);
                    dto.AvailableDays = leaveEntitlementService.ComputeAvailableDays(
                        balance.LeaveType.LeaveTypeCode,
                        balance,
                        asOfDate);
                    return dto;
                });

            return Result<IReadOnlyList<LeaveBalanceDto>>.Success(
                CompanyLeavePolicy.ApplyGenderParentalLeave(
                    consolidated.Concat(otherBalances).OrderBy(dto => dto.LeaveTypeName),
                    employee.Gender));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to get leave balance for {EmployeePublicId}", employeePublicId);
            return Result<IReadOnlyList<LeaveBalanceDto>>.Failure("Unable to retrieve leave balance.");
        }
    }

    public async Task<Result<LeaveRequestDto>> ApproveLeaveAsync(
        Guid leaveRequestPublicId,
        Guid approverUserPublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var leaveRequest = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                .Include(l => l.LeaveType)
                .FirstOrDefaultAsync(l => l.PublicId == leaveRequestPublicId, cancellationToken);

            if (leaveRequest is null)
            {
                return Result<LeaveRequestDto>.Failure("Leave request not found.");
            }

            if (leaveRequest.Status != LeaveRequestStatus.Pending)
            {
                return Result<LeaveRequestDto>.Failure(
                    $"Only pending requests can be approved. Current status: {leaveRequest.Status.ToDbValue()}.");
            }

            var approver = await userRepository.GetByPublicIdAsync(approverUserPublicId, cancellationToken);
            if (approver is null)
            {
                return Result<LeaveRequestDto>.Failure("Approver not found in Newmark user directory.");
            }

            var balance = await GetCanonicalBalanceRecordAsync(
                leaveRequest.EmployeeId,
                leaveRequest.LeaveType.LeaveTypeCode,
                leaveRequest.StartDate.Year,
                leaveRequest.Employee.Gender,
                cancellationToken);

            if (balance is not null)
            {
                balance.PendingDays = Math.Max(0, balance.PendingDays - leaveRequest.TotalDays);
                balance.UsedDays += leaveRequest.TotalDays;
                balance.UpdatedAt = DateTime.UtcNow;
                leaveBalanceRepository.Update(balance);
            }

            var canonicalType = await ResolveLeaveTypeAsync(leaveRequest.LeaveType.LeaveTypeCode, cancellationToken);
            if (canonicalType is not null && leaveRequest.LeaveTypeId != canonicalType.Id)
            {
                leaveRequest.LeaveTypeId = canonicalType.Id;
            }

            leaveRequest.Status = LeaveRequestStatus.Approved;
            leaveRequest.ApprovedByUserId = approver.Id;
            leaveRequest.ApprovedAt = DateTime.UtcNow;
            leaveRequest.UpdatedAt = DateTime.UtcNow;

            leaveRequestRepository.Update(leaveRequest);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                .Include(l => l.LeaveType)
                .Include(l => l.ApprovedByUser)
                .FirstAsync(l => l.Id == leaveRequest.Id, cancellationToken);

            logger.LogInformation(
                "Leave approved by {ApproverEmail} for {EmployeeCode}",
                approver.Email,
                leaveRequest.Employee.EmployeeCode);

            return Result<LeaveRequestDto>.Success(DtoMappers.ToDto(loaded));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to approve leave {LeaveRequestPublicId}", leaveRequestPublicId);
            return Result<LeaveRequestDto>.Failure("Unable to approve leave request.");
        }
    }

    public async Task<Result<LeaveRequestDto>> RejectLeaveAsync(
        Guid leaveRequestPublicId,
        Guid approverUserPublicId,
        string rejectionReason,
        CancellationToken cancellationToken = default)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(rejectionReason))
            {
                return Result<LeaveRequestDto>.Failure("Rejection reason is required.");
            }

            var leaveRequest = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                .Include(l => l.LeaveType)
                .FirstOrDefaultAsync(l => l.PublicId == leaveRequestPublicId, cancellationToken);

            if (leaveRequest is null)
            {
                return Result<LeaveRequestDto>.Failure("Leave request not found.");
            }

            if (leaveRequest.Status != LeaveRequestStatus.Pending)
            {
                return Result<LeaveRequestDto>.Failure("Only pending requests can be rejected.");
            }

            var approver = await userRepository.GetByPublicIdAsync(approverUserPublicId, cancellationToken);
            if (approver is null)
            {
                return Result<LeaveRequestDto>.Failure("Approver not found.");
            }

            var balance = await GetCanonicalBalanceRecordAsync(
                leaveRequest.EmployeeId,
                leaveRequest.LeaveType.LeaveTypeCode,
                leaveRequest.StartDate.Year,
                leaveRequest.Employee.Gender,
                cancellationToken);

            if (balance is not null)
            {
                balance.PendingDays = Math.Max(0, balance.PendingDays - leaveRequest.TotalDays);
                balance.UpdatedAt = DateTime.UtcNow;
                leaveBalanceRepository.Update(balance);
            }

            leaveRequest.Status = LeaveRequestStatus.Rejected;
            leaveRequest.ApprovedByUserId = approver.Id;
            leaveRequest.ApprovedAt = DateTime.UtcNow;
            leaveRequest.RejectionReason = rejectionReason.Trim();
            leaveRequest.UpdatedAt = DateTime.UtcNow;

            leaveRequestRepository.Update(leaveRequest);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                .Include(l => l.LeaveType)
                .Include(l => l.ApprovedByUser)
                .FirstAsync(l => l.Id == leaveRequest.Id, cancellationToken);

            logger.LogInformation(
                "Leave rejected by {ApproverEmail} for {EmployeeCode}",
                approver.Email,
                leaveRequest.Employee.EmployeeCode);

            return Result<LeaveRequestDto>.Success(DtoMappers.ToDto(loaded));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to reject leave {LeaveRequestPublicId}", leaveRequestPublicId);
            return Result<LeaveRequestDto>.Failure("Unable to reject leave request.");
        }
    }

    public async Task<Result<IReadOnlyList<LeaveRequestDto>>> GetPendingLeaveRequestsAsync(
        CancellationToken cancellationToken = default)
    {
        try
        {
            var requests = await leaveRequestRepository.Query()
                .Include(l => l.Employee)
                    .ThenInclude(e => e!.Department)
                .Include(l => l.LeaveType)
                .Include(l => l.ApprovedByUser)
                .Where(l => l.Status == LeaveRequestStatus.Pending)
                .OrderByDescending(l => l.SubmittedAt)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<LeaveRequestDto>>.Success(
                requests.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to get pending leave requests");
            return Result<IReadOnlyList<LeaveRequestDto>>.Failure("Unable to retrieve pending leave requests.");
        }
    }

    public async Task<Result<IReadOnlyList<LeaveRequestDto>>> GetAllLeaveRequestsAsync(
        CancellationToken cancellationToken = default)
    {
        try
        {
            var requests = await leaveRequestRepository.Query()
                .AsNoTracking()
                .Include(l => l.Employee)
                    .ThenInclude(e => e!.Department)
                .Include(l => l.LeaveType)
                .Include(l => l.ApprovedByUser)
                .OrderByDescending(l => l.SubmittedAt)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<LeaveRequestDto>>.Success(
                requests.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to get all leave requests");
            return Result<IReadOnlyList<LeaveRequestDto>>.Failure("Unable to retrieve leave requests.");
        }
    }

    private async Task<LeaveType?> ResolveLeaveTypeAsync(
        string leaveTypeCode,
        CancellationToken cancellationToken)
    {
        var canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(leaveTypeCode);
        if (canonical is null)
        {
            return null;
        }

        var aliases = CompanyLeavePolicy.GetAliasCodes(canonical).ToList();

        return await leaveTypeRepository.Query()
            .Where(lt => lt.IsActive && aliases.Contains(lt.LeaveTypeCode))
            .OrderBy(lt => lt.LeaveTypeCode == canonical ? 0 : 1)
            .ThenBy(lt => lt.LeaveTypeCode)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private async Task<LeaveBalance?> GetCanonicalBalanceRecordAsync(
        long employeeId,
        string leaveTypeCode,
        int balanceYear,
        string? employeeGender,
        CancellationToken cancellationToken)
    {
        var canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(leaveTypeCode);
        if (canonical is null)
        {
            var leaveType = await leaveTypeRepository.Query()
                .FirstOrDefaultAsync(lt => lt.LeaveTypeCode == leaveTypeCode, cancellationToken);
            if (leaveType is null)
            {
                return null;
            }

            return await leaveBalanceRepository.GetByEmployeeTypeAndYearAsync(
                employeeId,
                leaveType.Id,
                balanceYear,
                cancellationToken);
        }

        var aliases = CompanyLeavePolicy.GetBalanceAliasCodes(canonical, employeeGender);
        var balances = await leaveBalanceRepository.Query()
            .Include(b => b.LeaveType)
            .Where(b =>
                b.EmployeeId == employeeId
                && b.BalanceYear == balanceYear
                && aliases.Contains(b.LeaveType.LeaveTypeCode))
            .ToListAsync(cancellationToken);

        return balances.FirstOrDefault(b =>
                   string.Equals(b.LeaveType.LeaveTypeCode, canonical, StringComparison.OrdinalIgnoreCase))
               ?? balances.FirstOrDefault();
    }

    private async Task<LeaveBalance?> BuildMergedCanonicalBalanceAsync(
        long employeeId,
        string leaveTypeCode,
        int balanceYear,
        string? employeeGender,
        CancellationToken cancellationToken)
    {
        var canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(leaveTypeCode);
        if (canonical is null)
        {
            return await GetCanonicalBalanceRecordAsync(
                employeeId,
                leaveTypeCode,
                balanceYear,
                employeeGender,
                cancellationToken);
        }

        var aliases = CompanyLeavePolicy.GetBalanceAliasCodes(canonical, employeeGender);
        var balances = await leaveBalanceRepository.Query()
            .Include(b => b.LeaveType)
            .Where(b =>
                b.EmployeeId == employeeId
                && b.BalanceYear == balanceYear
                && aliases.Contains(b.LeaveType.LeaveTypeCode))
            .ToListAsync(cancellationToken);

        if (balances.Count == 0)
        {
            return null;
        }

        return MergeBalances(balances);
    }

    private static LeaveBalance MergeBalances(IReadOnlyList<LeaveBalance> balances)
    {
        var primary = balances.FirstOrDefault(b =>
                          CompanyLeavePolicy.IsCanonicalLeaveTypeCode(b.LeaveType.LeaveTypeCode))
                      ?? balances[0];

        return new LeaveBalance
        {
            EmployeeId = primary.EmployeeId,
            LeaveTypeId = primary.LeaveTypeId,
            BalanceYear = primary.BalanceYear,
            LeaveType = primary.LeaveType,
            EntitledDays = balances.Sum(b => b.EntitledDays),
            UsedDays = balances.Sum(b => b.UsedDays),
            PendingDays = balances.Sum(b => b.PendingDays),
            CarriedForwardDays = balances.Sum(b => b.CarriedForwardDays),
        };
    }
}
