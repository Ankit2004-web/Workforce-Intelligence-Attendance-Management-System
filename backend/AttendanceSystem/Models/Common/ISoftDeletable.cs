namespace AttendanceSystem.Models.Common;

public interface ISoftDeletable
{
    bool IsDeleted { get; set; }
}
