using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.DTOs.Employees;
using AttendanceSystem.DTOs.Leave;
using AttendanceSystem.DTOs.Notifications;
using AttendanceSystem.DTOs.Roles;
using AttendanceSystem.DTOs.Settings;
using AttendanceSystem.DTOs.Shifts;
using AttendanceSystem.DTOs.Users;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Helpers.Mappings;

public static class DtoMappers
{
    private static readonly string[] PortalRolePriority = ["admin", "hr", "manager", "employee"];

    public static string? ResolvePrimaryPortalRoleCode(User? user)
    {
        if (user?.UserRoles is null || user.UserRoles.Count == 0)
        {
            return null;
        }

        var activeCodes = user.UserRoles
            .Where(ur => ur.IsActive)
            .Select(ur => ur.Role?.RoleCode)
            .Where(code => !string.IsNullOrWhiteSpace(code))
            .Select(code => code!)
            .ToList();

        return PortalRolePriority.FirstOrDefault(code => activeCodes.Contains(code))
            ?? activeCodes.FirstOrDefault();
    }

    public static EmployeeDto ToDto(Employee employee)
    {
        return new EmployeeDto
        {
            PublicId = employee.PublicId,
            EmployeeCode = employee.EmployeeCode,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            FullName = employee.FullName,
            Email = employee.Email,
            Phone = employee.Phone,
            Gender = employee.Gender,
            DepartmentPublicId = employee.Department?.PublicId ?? Guid.Empty,
            DepartmentName = employee.Department?.DepartmentName ?? string.Empty,
            LocationName = employee.Location?.LocationName,
            LocationPublicId = employee.Location?.PublicId,
            ManagerName = employee.Manager?.FullName,
            JobTitle = employee.JobTitle,
            JoiningDate = employee.JoiningDate,
            EmploymentStatus = employee.EmploymentStatus.ToDbValue(),
            EmploymentType = employee.EmploymentType.ToDbValue(),
            WorkingShiftTemplatePublicId = employee.WorkingShiftTemplate?.PublicId,
            WorkingShiftDisplay = FormatWorkingShift(employee.WorkingShiftTemplate),
            ProfilePictureUrl = employee.User?.ProfilePictureUrl,
            PortalRoleCode = ResolvePrimaryPortalRoleCode(employee.User),
            Username = employee.User?.Username
        };
    }

    public static string FormatWorkingShift(Shift? shift)
    {
        if (shift is null)
        {
            return string.Empty;
        }

        return $"{shift.TemplateName} ({shift.StartTime:h:mm tt} - {shift.EndTime:h:mm tt})";
    }

    public static UserDto ToDto(User user)
    {
        return new UserDto
        {
            PublicId = user.PublicId,
            Username = user.Username,
            Email = user.Email,
            FullName = user.FullName,
            Phone = user.Phone,
            Status = user.Status.ToDbValue(),
            Roles = user.UserRoles
                .Where(ur => ur.IsActive)
                .Select(ur => ur.Role.RoleName)
                .Distinct()
                .ToList(),
            PrimaryRoleCode = user.UserRoles
                .Where(ur => ur.IsActive)
                .Select(ur => ur.Role.RoleCode)
                .FirstOrDefault(),
            CreatedAt = user.CreatedAt,
            LastLoginAt = user.LastLoginAt
        };
    }

    public static RoleDto ToDto(Role role)
    {
        return new RoleDto
        {
            PublicId = role.PublicId,
            RoleCode = role.RoleCode,
            RoleName = role.RoleName,
            Description = role.Description,
            IsSystemRole = role.IsSystemRole,
            IsActive = role.IsActive,
            AssignedUserCount = role.UserRoles.Count(ur => ur.IsActive)
        };
    }

    public static RolePermissionDto ToPermissionDto(Permission permission, bool isGranted)
    {
        return new RolePermissionDto
        {
            PermissionKey = $"{permission.Module.ModuleCode}:{permission.PermissionAction.ActionCode}",
            ModuleName = permission.Module.ModuleName,
            ActionName = permission.PermissionAction.ActionName,
            IsGranted = isGranted
        };
    }

    public static AttendanceDto ToDto(Attendance attendance)
    {
        var dto = new AttendanceDto
        {
            PublicId = attendance.PublicId,
            EmployeePublicId = attendance.Employee?.PublicId ?? Guid.Empty,
            EmployeeName = attendance.Employee?.FullName ?? string.Empty,
            AttendanceDate = attendance.AttendanceDate,
            CheckInTime = attendance.CheckInTime,
            CheckOutTime = attendance.CheckOutTime,
            WorkMinutes = attendance.WorkMinutes,
            BreakMinutes = attendance.BreakMinutes,
            Status = attendance.Status.ToDbValue(),
            LateMinutes = attendance.LateMinutes,
            Source = attendance.Source?.ToDbValue(),
            ShiftName = attendance.Shift?.TemplateName
        };

        ApplyBreakState(dto, attendance.Events);
        return dto;
    }

    private static void ApplyBreakState(AttendanceDto dto, IEnumerable<AttendanceEvent>? events)
    {
        var breakEvents = (events ?? [])
            .Where(e => e.EventType is AttendanceEventType.BreakStart or AttendanceEventType.BreakEnd)
            .OrderBy(e => e.EventTime)
            .ToList();

        if (breakEvents.Count == 0)
        {
            return;
        }

        var starts = breakEvents
            .Where(e => e.EventType == AttendanceEventType.BreakStart)
            .Select(e => e.EventTime)
            .ToList();
        var ends = breakEvents
            .Where(e => e.EventType == AttendanceEventType.BreakEnd)
            .Select(e => e.EventTime)
            .ToList();

        if (starts.Count > ends.Count)
        {
            dto.IsOnBreak = true;
            dto.BreakStartTime = starts[^1];
            return;
        }

        dto.IsOnBreak = false;
        if (starts.Count > 0)
        {
            dto.BreakStartTime = starts[^1];
        }

        if (ends.Count > 0)
        {
            dto.BreakEndTime = ends[^1];
        }
    }

    public static LeaveRequestDto ToDto(LeaveRequest request)
    {
        return new LeaveRequestDto
        {
            PublicId = request.PublicId,
            EmployeePublicId = request.Employee?.PublicId ?? Guid.Empty,
            EmployeeName = request.Employee?.FullName ?? string.Empty,
            EmployeeCode = request.Employee?.EmployeeCode,
            DepartmentName = request.Employee?.Department?.DepartmentName,
            LeaveTypeName = request.LeaveType?.LeaveTypeName ?? string.Empty,
            LeaveTypeCode = request.LeaveType?.LeaveTypeCode ?? string.Empty,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            TotalDays = request.TotalDays,
            Reason = request.Reason,
            Status = request.Status.ToDbValue(),
            SubmittedAt = request.SubmittedAt,
            ApprovedByName = request.ApprovedByUser?.FullName
        };
    }

    public static LeaveBalanceDto ToDto(LeaveBalance balance)
    {
        return new LeaveBalanceDto
        {
            LeaveTypeCode = balance.LeaveType?.LeaveTypeCode ?? string.Empty,
            LeaveTypeName = balance.LeaveType?.LeaveTypeName ?? string.Empty,
            BalanceYear = balance.BalanceYear,
            EntitledDays = balance.EntitledDays,
            UsedDays = balance.UsedDays,
            PendingDays = balance.PendingDays,
            CarriedForwardDays = balance.CarriedForwardDays,
            AvailableDays = balance.AvailableDays
        };
    }

    public static ShiftDto ToDto(Shift shift)
    {
        return new ShiftDto
        {
            PublicId = shift.PublicId,
            TemplateCode = shift.TemplateCode,
            TemplateName = shift.TemplateName,
            StartTime = shift.StartTime,
            EndTime = shift.EndTime,
            BreakMinutes = shift.BreakMinutes,
            IsOvernight = shift.IsOvernight,
            IsActive = shift.IsActive
        };
    }

    public static NotificationDto ToDto(Notification notification)
    {
        return new NotificationDto
        {
            PublicId = notification.PublicId,
            Title = notification.Title,
            Message = notification.Message,
            Category = notification.NotificationType?.Category.ToDbValue() ?? string.Empty,
            Status = notification.Status.ToDbValue(),
            Channel = notification.Channel.ToDbValue(),
            CreatedAt = notification.CreatedAt,
            ModuleRoute = notification.ModuleRoute,
            IsActionItem = false
        };
    }

    public static SettingsDto ToDto(SystemSetting setting)
    {
        return new SettingsDto
        {
            SettingKey = setting.SettingKey,
            SettingValue = setting.SettingValue,
            SettingGroup = setting.SettingGroup,
            Description = setting.Description,
            UpdatedAt = setting.UpdatedAt
        };
    }

    public static EmploymentStatus ParseEmploymentStatus(string value)
    {
        return EnumMappings.ToEmploymentStatus(value);
    }

    public static EmploymentType ParseEmploymentType(string value)
    {
        return EnumMappings.ToEmploymentType(value);
    }
}
