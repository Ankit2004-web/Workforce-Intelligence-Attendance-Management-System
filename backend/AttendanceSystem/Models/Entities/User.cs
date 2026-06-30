using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class User : PublicEntity, ISoftDeletable
{
    public string Username { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public string? PasswordSalt { get; set; }

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public UserStatus Status { get; set; } = UserStatus.Active;

    public bool IsTwoFactorEnabled { get; set; }

    public string? ProfilePictureUrl { get; set; }

    public DateTime? LastLoginAt { get; set; }

    public int FailedLoginAttempts { get; set; }

    public DateTime? LockedUntil { get; set; }

    public bool IsDeleted { get; set; }

    public string FullName => $"{FirstName} {LastName}".Trim();

    public Employee? Employee { get; set; }

    public ICollection<UserRole> UserRoles { get; set; } = [];

    public ICollection<Notification> Notifications { get; set; } = [];

    public ICollection<UserNotificationPreference> NotificationPreferences { get; set; } = [];

    public ICollection<AuditLog> AuditLogs { get; set; } = [];

    public ICollection<LeaveRequest> ApprovedLeaveRequests { get; set; } = [];

    public ICollection<ShiftAssignment> AssignedShifts { get; set; } = [];

    public ICollection<AttendanceCorrection> RequestedAttendanceCorrections { get; set; } = [];

    public ICollection<AttendanceCorrection> ReviewedAttendanceCorrections { get; set; } = [];
}
