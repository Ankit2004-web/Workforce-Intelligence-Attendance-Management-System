namespace AttendanceSystem.DTOs.Permissions;

public class UpdatePermissionMatrixDto
{
    public Guid RolePublicId { get; set; }

    public long PermissionPublicId { get; set; }

    public bool IsGranted { get; set; }
}
