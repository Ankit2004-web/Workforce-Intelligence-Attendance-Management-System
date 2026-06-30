namespace AttendanceSystem.Models.Common;

public abstract class PublicEntity : AuditableEntity
{
    public Guid PublicId { get; set; }
}
