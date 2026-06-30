namespace AttendanceSystem.DTOs.Shifts;

public class ShiftAssignmentDto
{
    public Guid PublicId { get; set; }

    public Guid EmployeePublicId { get; set; }

    public string EmployeeName { get; set; } = string.Empty;

    public string EmployeeCode { get; set; } = string.Empty;

    public Guid ShiftPublicId { get; set; }

    public string ShiftTemplateCode { get; set; } = string.Empty;

    public string ShiftTemplateName { get; set; } = string.Empty;

    public DateOnly EffectiveFrom { get; set; }

    public DateOnly? EffectiveTo { get; set; }

    public bool IsActive { get; set; }
}
