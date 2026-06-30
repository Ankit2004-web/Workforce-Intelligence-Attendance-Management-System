using AttendanceSystem.Models.Entities;

namespace AttendanceSystem.Services.Interfaces;

public interface ILeaveNotificationService
{
    Task NotifyManagerOfPendingLeaveAsync(
        LeaveRequest leaveRequest,
        Employee employee,
        LeaveType leaveType,
        CancellationToken cancellationToken = default);
}
