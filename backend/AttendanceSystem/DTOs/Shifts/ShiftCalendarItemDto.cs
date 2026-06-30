namespace AttendanceSystem.DTOs.Shifts;

public class ShiftCalendarItemDto
{
    public DateOnly Date { get; set; }

    public Guid EmployeePublicId { get; set; }

    public string EmployeeName { get; set; } = string.Empty;

    public string EmployeeCode { get; set; } = string.Empty;

    public Guid ShiftPublicId { get; set; }

    public string ShiftTemplateName { get; set; } = string.Empty;
}
