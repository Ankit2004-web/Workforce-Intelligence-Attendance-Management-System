namespace AttendanceSystem.Models.Common;

public abstract class PublicCreatedEntity : BaseEntity
{
    public Guid PublicId { get; set; }

    public DateTime CreatedAt { get; set; }
}
