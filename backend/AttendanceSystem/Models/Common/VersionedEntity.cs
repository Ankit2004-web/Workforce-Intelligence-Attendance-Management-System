namespace AttendanceSystem.Models.Common;

public abstract class VersionedEntity : BaseEntity
{
    public DateTime UpdatedAt { get; set; }

    public byte[] RowVersion { get; set; } = [];
}
