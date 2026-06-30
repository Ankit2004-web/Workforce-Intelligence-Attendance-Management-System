using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Enums;

namespace AttendanceSystem.Models.Entities;

public class Employee : SoftDeletablePublicEntity
{
    public long? UserId { get; set; }

    public string EmployeeCode { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public string? Gender { get; set; }

    public long DepartmentId { get; set; }

    public long? LocationId { get; set; }

    public long? ManagerId { get; set; }

    public DateOnly JoiningDate { get; set; }

    public EmploymentStatus EmploymentStatus { get; set; } = EmploymentStatus.Active;

    public EmploymentType EmploymentType { get; set; } = EmploymentType.FullTime;

    public long? WorkingShiftTemplateId { get; set; }

    public string? JobTitle { get; set; }

    public string FullName => $"{FirstName} {LastName}".Trim();

    public User? User { get; set; }

    public Department Department { get; set; } = null!;

    public Location? Location { get; set; }

    public Employee? Manager { get; set; }

    public Shift? WorkingShiftTemplate { get; set; }

    public ICollection<Employee> DirectReports { get; set; } = [];

    public ICollection<Attendance> AttendanceRecords { get; set; } = [];

    public ICollection<LeaveRequest> LeaveRequests { get; set; } = [];

    public ICollection<LeaveBalance> LeaveBalances { get; set; } = [];

    public ICollection<ShiftAssignment> ShiftAssignments { get; set; } = [];
}
