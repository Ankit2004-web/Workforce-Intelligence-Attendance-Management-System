using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class AttendanceCorrectionService(
    IRepository<AttendanceCorrection> correctionRepository,
    IUserRepository userRepository,
    IUnitOfWork unitOfWork,
    ILogger<AttendanceCorrectionService> logger) : IAttendanceCorrectionService
{
    public async Task<Result<IReadOnlyList<AttendanceCorrectionDto>>> GetPendingAsync(
        CancellationToken cancellationToken = default)
    {
        return await GetAllByStatusAsync(AttendanceCorrectionStatus.Pending, cancellationToken);
    }

    public async Task<Result<IReadOnlyList<AttendanceCorrectionDto>>> GetAllAsync(
        string? status,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(status))
        {
            return await GetAllByStatusAsync(null, cancellationToken);
        }

        try
        {
            var parsedStatus = EnumMappings.ToAttendanceCorrectionStatus(status.Trim());
            return await GetAllByStatusAsync(parsedStatus, cancellationToken);
        }
        catch (ArgumentOutOfRangeException)
        {
            return Result<IReadOnlyList<AttendanceCorrectionDto>>.Failure(
                "Invalid correction status. Use Pending, Approved, Rejected, or Cancelled.");
        }
    }

    public async Task<Result<AttendanceCorrectionDto>> ApproveAsync(
        Guid publicId,
        Guid reviewerUserPublicId,
        CancellationToken cancellationToken = default)
    {
        return await UpdateStatusAsync(
            publicId,
            reviewerUserPublicId,
            AttendanceCorrectionStatus.Approved,
            null,
            cancellationToken);
    }

    public async Task<Result<AttendanceCorrectionDto>> RejectAsync(
        Guid publicId,
        Guid reviewerUserPublicId,
        string reviewComments,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(reviewComments))
        {
            return Result<AttendanceCorrectionDto>.Failure("Review comments are required for rejection.");
        }

        return await UpdateStatusAsync(
            publicId,
            reviewerUserPublicId,
            AttendanceCorrectionStatus.Rejected,
            reviewComments.Trim(),
            cancellationToken);
    }

    private async Task<Result<AttendanceCorrectionDto>> UpdateStatusAsync(
        Guid correctionPublicId,
        Guid reviewerUserPublicId,
        AttendanceCorrectionStatus status,
        string? reviewComments,
        CancellationToken cancellationToken)
    {
        try
        {
            var correction = await correctionRepository.Query()
                .Include(c => c.AttendanceRecord)
                    .ThenInclude(a => a.Employee)
                .FirstOrDefaultAsync(c => c.PublicId == correctionPublicId, cancellationToken);
            if (correction is null)
            {
                return Result<AttendanceCorrectionDto>.Failure("Attendance correction request not found.");
            }

            var reviewer = await userRepository.GetByPublicIdAsync(reviewerUserPublicId, cancellationToken);
            if (reviewer is null)
            {
                return Result<AttendanceCorrectionDto>.Failure("Reviewer user not found.");
            }

            correction.Status = status;
            correction.ReviewedByUserId = reviewer.Id;
            correction.ReviewedAt = DateTime.UtcNow;
            correction.ReviewComments = reviewComments;
            correctionRepository.Update(correction);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Result<AttendanceCorrectionDto>.Success(ToDto(correction));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update attendance correction {CorrectionPublicId}", correctionPublicId);
            return Result<AttendanceCorrectionDto>.Failure("Unable to update attendance correction request.");
        }
    }

    private async Task<Result<IReadOnlyList<AttendanceCorrectionDto>>> GetAllByStatusAsync(
        AttendanceCorrectionStatus? status,
        CancellationToken cancellationToken)
    {
        try
        {
            var query = correctionRepository.Query()
                .Include(c => c.AttendanceRecord)
                    .ThenInclude(a => a.Employee)
                .AsQueryable();

            if (status.HasValue)
            {
                query = query.Where(c => c.Status == status.Value);
            }

            var corrections = await query
                .OrderByDescending(c => c.SubmittedAt)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<AttendanceCorrectionDto>>.Success(
                corrections.Select(ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve attendance corrections");
            return Result<IReadOnlyList<AttendanceCorrectionDto>>.Failure(
                "Unable to retrieve attendance correction requests.");
        }
    }

    private static AttendanceCorrectionDto ToDto(AttendanceCorrection correction)
    {
        var employee = correction.AttendanceRecord?.Employee;

        return new AttendanceCorrectionDto
        {
            PublicId = correction.PublicId,
            EmployeeName = employee?.FullName ?? string.Empty,
            EmployeeCode = employee?.EmployeeCode ?? string.Empty,
            AttendanceDate = correction.AttendanceRecord?.AttendanceDate ?? default,
            RequestedChange = correction.RequestedChange,
            Reason = correction.Reason,
            Status = correction.Status.ToDbValue(),
            SubmittedAt = correction.SubmittedAt
        };
    }
}
