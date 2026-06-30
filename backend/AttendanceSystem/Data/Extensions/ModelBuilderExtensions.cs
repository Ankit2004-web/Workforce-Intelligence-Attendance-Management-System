using AttendanceSystem.Helpers.Constants;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Data.Extensions;

internal static class ModelBuilderExtensions
{
    public static void ApplyDefaultSchema(this ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema(DatabaseSchema.Name);
    }
}
