using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Services.Interfaces;

public interface ILeaveEntitlementService
{
    decimal ComputeAvailableDays(
        string leaveTypeCode,
        LeaveBalance? balance,
        DateOnly asOfDate);

    Task<Result> ValidateRequestAsync(
        long employeeId,
        long leaveTypeId,
        string leaveTypeCode,
        DateOnly startDate,
        DateOnly endDate,
        decimal requestedDays,
        LeaveBalance? balance,
        CancellationToken cancellationToken = default);
}
