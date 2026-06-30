namespace AttendanceSystem.DTOs.Permissions;

public class BatchUpdatePermissionMatrixDto
{
    public IReadOnlyList<UpdatePermissionMatrixDto> Changes { get; set; } = [];
}
