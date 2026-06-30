namespace AttendanceSystem.Models.Enums;

public static class EnumMappings
{
    public static string ToDbValue(this EmploymentStatus status) => status switch
    {
        EmploymentStatus.Active => "Active",
        EmploymentStatus.Inactive => "Inactive",
        EmploymentStatus.OnLeave => "On Leave",
        EmploymentStatus.Probation => "Probation",
        EmploymentStatus.Terminated => "Terminated",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static EmploymentStatus ToEmploymentStatus(string value) => value switch
    {
        "Active" => EmploymentStatus.Active,
        "Inactive" => EmploymentStatus.Inactive,
        "On Leave" => EmploymentStatus.OnLeave,
        "Probation" => EmploymentStatus.Probation,
        "Terminated" => EmploymentStatus.Terminated,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this AttendanceStatus status) => status switch
    {
        AttendanceStatus.Present => "Present",
        AttendanceStatus.Late => "Late",
        AttendanceStatus.Absent => "Absent",
        AttendanceStatus.HalfDay => "Half Day",
        AttendanceStatus.OnLeave => "On Leave",
        AttendanceStatus.Holiday => "Holiday",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static AttendanceStatus ToAttendanceStatus(string value) => value switch
    {
        "Present" => AttendanceStatus.Present,
        "Late" => AttendanceStatus.Late,
        "Absent" => AttendanceStatus.Absent,
        "Half Day" => AttendanceStatus.HalfDay,
        "On Leave" => AttendanceStatus.OnLeave,
        "Holiday" => AttendanceStatus.Holiday,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this AttendanceEventType eventType) => eventType switch
    {
        AttendanceEventType.CheckIn => "CheckIn",
        AttendanceEventType.CheckOut => "CheckOut",
        AttendanceEventType.BreakStart => "BreakStart",
        AttendanceEventType.BreakEnd => "BreakEnd",
        AttendanceEventType.AutoCheckOut => "AutoCheckOut",
        _ => throw new ArgumentOutOfRangeException(nameof(eventType), eventType, null)
    };

    public static AttendanceEventType ToAttendanceEventType(string value) => value switch
    {
        "CheckIn" => AttendanceEventType.CheckIn,
        "CheckOut" => AttendanceEventType.CheckOut,
        "BreakStart" => AttendanceEventType.BreakStart,
        "BreakEnd" => AttendanceEventType.BreakEnd,
        "AutoCheckOut" => AttendanceEventType.AutoCheckOut,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this AttendanceSource source) => source switch
    {
        AttendanceSource.Web => "Web",
        AttendanceSource.Mobile => "Mobile",
        AttendanceSource.Biometric => "Biometric",
        AttendanceSource.Manual => "Manual",
        AttendanceSource.System => "System",
        _ => throw new ArgumentOutOfRangeException(nameof(source), source, null)
    };

    public static AttendanceSource ToAttendanceSource(string value) => value.Trim() switch
    {
        "Web" or "Web Portal" => AttendanceSource.Web,
        "Mobile" or "Mobile App" => AttendanceSource.Mobile,
        "Biometric" => AttendanceSource.Biometric,
        "Manual" or "Manual Entry" => AttendanceSource.Manual,
        "System" => AttendanceSource.System,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this UserStatus status) => status switch
    {
        UserStatus.Active => "Active",
        UserStatus.Inactive => "Inactive",
        UserStatus.Locked => "Locked",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static UserStatus ToUserStatus(string value) => value switch
    {
        "Active" => UserStatus.Active,
        "Inactive" => UserStatus.Inactive,
        "Locked" => UserStatus.Locked,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this LeaveRequestStatus status) => status switch
    {
        LeaveRequestStatus.Pending => "Pending",
        LeaveRequestStatus.Approved => "Approved",
        LeaveRequestStatus.Rejected => "Rejected",
        LeaveRequestStatus.Cancelled => "Cancelled",
        LeaveRequestStatus.Escalated => "Escalated",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static LeaveRequestStatus ToLeaveRequestStatus(string value) => value switch
    {
        "Pending" => LeaveRequestStatus.Pending,
        "Approved" => LeaveRequestStatus.Approved,
        "Rejected" => LeaveRequestStatus.Rejected,
        "Cancelled" => LeaveRequestStatus.Cancelled,
        "Escalated" => LeaveRequestStatus.Escalated,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this NotificationChannel channel) => channel switch
    {
        NotificationChannel.InApp => "InApp",
        NotificationChannel.Email => "Email",
        NotificationChannel.Teams => "Teams",
        _ => throw new ArgumentOutOfRangeException(nameof(channel), channel, null)
    };

    public static NotificationChannel ToNotificationChannel(string value) => value switch
    {
        "InApp" => NotificationChannel.InApp,
        "Email" => NotificationChannel.Email,
        "Teams" => NotificationChannel.Teams,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this NotificationDeliveryStatus status) => status switch
    {
        NotificationDeliveryStatus.Unread => "Unread",
        NotificationDeliveryStatus.Read => "Read",
        NotificationDeliveryStatus.Archived => "Archived",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static NotificationDeliveryStatus ToNotificationDeliveryStatus(string value) => value switch
    {
        "Unread" => NotificationDeliveryStatus.Unread,
        "Read" => NotificationDeliveryStatus.Read,
        "Archived" => NotificationDeliveryStatus.Archived,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this NotificationCategory category) => category switch
    {
        NotificationCategory.Attendance => "Attendance",
        NotificationCategory.Leave => "Leave",
        NotificationCategory.Shift => "Shift",
        NotificationCategory.System => "System",
        _ => throw new ArgumentOutOfRangeException(nameof(category), category, null)
    };

    public static NotificationCategory ToNotificationCategory(string value) => value switch
    {
        "Attendance" => NotificationCategory.Attendance,
        "Leave" => NotificationCategory.Leave,
        "Shift" => NotificationCategory.Shift,
        "System" => NotificationCategory.System,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this LeaveApprovalStepStatus status) => status switch
    {
        LeaveApprovalStepStatus.Pending => "Pending",
        LeaveApprovalStepStatus.Approved => "Approved",
        LeaveApprovalStepStatus.Rejected => "Rejected",
        LeaveApprovalStepStatus.Skipped => "Skipped",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static LeaveApprovalStepStatus ToLeaveApprovalStepStatus(string value) => value switch
    {
        "Pending" => LeaveApprovalStepStatus.Pending,
        "Approved" => LeaveApprovalStepStatus.Approved,
        "Rejected" => LeaveApprovalStepStatus.Rejected,
        "Skipped" => LeaveApprovalStepStatus.Skipped,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };

    public static string ToDbValue(this EmploymentType type) => type switch
    {
        EmploymentType.Intern => "Intern",
        EmploymentType.FullTime => "Full-Time",
        EmploymentType.Contractor => "Contractor",
        _ => throw new ArgumentOutOfRangeException(nameof(type), type, null)
    };

    public static EmploymentType ToEmploymentType(string value) => value.Trim() switch
    {
        "Intern" => EmploymentType.Intern,
        "Full-Time" or "Full Time" or "Full-Time Employee" => EmploymentType.FullTime,
        "Contractor" or "Contract" or "Consultant" or "Part-Time" => EmploymentType.Contractor,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, "Employment type must be Intern, Full-Time, or Contractor.")
    };

    public static string ToDbValue(this AttendanceCorrectionStatus status) => status switch
    {
        AttendanceCorrectionStatus.Pending => "Pending",
        AttendanceCorrectionStatus.Approved => "Approved",
        AttendanceCorrectionStatus.Rejected => "Rejected",
        AttendanceCorrectionStatus.Cancelled => "Cancelled",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    public static AttendanceCorrectionStatus ToAttendanceCorrectionStatus(string value) => value switch
    {
        "Pending" => AttendanceCorrectionStatus.Pending,
        "Approved" => AttendanceCorrectionStatus.Approved,
        "Rejected" => AttendanceCorrectionStatus.Rejected,
        "Cancelled" => AttendanceCorrectionStatus.Cancelled,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, null)
    };
}
