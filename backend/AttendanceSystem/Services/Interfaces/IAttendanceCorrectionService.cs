using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface IAttendanceCorrectionService
{
    Task<Result<IReadOnlyList<AttendanceCorrectionDto>>> GetPendingAsync(CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<AttendanceCorrectionDto>>> GetAllAsync(
        string? status,
        CancellationToken cancellationToken = default);

    Task<Result<AttendanceCorrectionDto>> ApproveAsync(
        Guid publicId,
        Guid reviewerUserPublicId,
        CancellationToken cancellationToken = default);

    Task<Result<AttendanceCorrectionDto>> RejectAsync(
        Guid publicId,
        Guid reviewerUserPublicId,
        string reviewComments,
        CancellationToken cancellationToken = default);
}
