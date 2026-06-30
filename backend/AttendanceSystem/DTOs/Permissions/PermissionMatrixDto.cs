namespace AttendanceSystem.DTOs.Permissions;

public class PermissionMatrixDto
{
    public IReadOnlyList<string> Modules { get; set; } = [];

    public IReadOnlyList<string> Actions { get; set; } = [];

    public IReadOnlyList<PermissionMatrixRoleDto> Roles { get; set; } = [];

    public IReadOnlyList<PermissionMatrixEntryDto> Entries { get; set; } = [];
}

public class PermissionMatrixRoleDto
{
    public Guid PublicId { get; set; }

    public string RoleCode { get; set; } = string.Empty;

    public string RoleName { get; set; } = string.Empty;
}

public class PermissionMatrixEntryDto
{
    public long PermissionPublicId { get; set; }

    public string ModuleCode { get; set; } = string.Empty;

    public string ModuleName { get; set; } = string.Empty;

    public string ActionCode { get; set; } = string.Empty;

    public string ActionName { get; set; } = string.Empty;

    public Guid RolePublicId { get; set; }

    public bool IsGranted { get; set; }
}
