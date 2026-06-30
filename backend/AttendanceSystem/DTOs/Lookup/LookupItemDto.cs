namespace AttendanceSystem.DTOs.Lookup;

public class LookupItemDto
{
    public Guid PublicId { get; set; }

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;
}

public class LeaveTypeLookupDto
{
    public string LeaveTypeCode { get; set; } = string.Empty;

    public string LeaveTypeName { get; set; } = string.Empty;
}
