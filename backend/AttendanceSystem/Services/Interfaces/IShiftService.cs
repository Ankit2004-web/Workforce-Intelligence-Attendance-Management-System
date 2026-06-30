using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Shifts;

namespace AttendanceSystem.Services.Interfaces;

public interface IShiftService
{
    Task<Result<IReadOnlyList<ShiftDto>>> GetAllAsync(CancellationToken cancellationToken = default);

    Task<Result<ShiftDto>> GetByPublicIdAsync(Guid publicId, CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<ShiftAssignmentDto>>> GetAssignmentsAsync(
        DateOnly from,
        DateOnly to,
        Guid? departmentPublicId,
        CancellationToken cancellationToken = default);

    Task<Result<ShiftAssignmentDto>> CreateAssignmentAsync(
        CreateShiftAssignmentDto request,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<ShiftCalendarItemDto>>> GetCalendarAsync(
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default);
}
