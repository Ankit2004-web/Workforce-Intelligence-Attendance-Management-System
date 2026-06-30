namespace AttendanceSystem.Models.Common;

public abstract class SoftDeletablePublicEntity : PublicEntity, ISoftDeletable
{
    public bool IsDeleted { get; set; }
}
