using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Attendance;

namespace AttendanceSystem.Services.Interfaces;

public interface IAttendanceService
{
    Task<Result<AttendanceDto>> CheckInAsync(
        CheckInDto request,
        CancellationToken cancellationToken = default);

    Task<Result<AttendanceDto>> CheckOutAsync(
        CheckOutDto request,
        CancellationToken cancellationToken = default);

    Task<Result<AttendanceDto>> BreakStartAsync(
        BreakActionDto request,
        CancellationToken cancellationToken = default);

    Task<Result<AttendanceDto>> BreakEndAsync(
        BreakActionDto request,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<AttendanceDto>>> GetAttendanceHistoryAsync(
        Guid employeePublicId,
        DateOnly? from,
        DateOnly? to,
        CancellationToken cancellationToken = default);

    Task<Result<AttendanceDto>> GetTodayAttendanceAsync(
        Guid employeePublicId,
        CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<AttendanceDto>>> GetOrganizationAttendanceHistoryAsync(
        DateOnly? from,
        DateOnly? to,
        Guid? employeePublicId = null,
        CancellationToken cancellationToken = default);
}
