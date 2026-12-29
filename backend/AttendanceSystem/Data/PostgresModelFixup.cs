using AttendanceSystem.Models.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace AttendanceSystem.Data;

internal static class PostgresModelFixup
{
    public static void Apply(ModelBuilder modelBuilder)
    {
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            RemoveSqlServerAnnotations(entity);
            foreach (var property in entity.GetProperties())
            {
                RemoveSqlServerAnnotations(property);
                RewriteColumnType(property);
                if (property.Name == nameof(AuditableEntity.RowVersion) && property.ClrType == typeof(byte[]))
                {
                    property.SetColumnType("bytea");
                    property.IsConcurrencyToken = false;
                    property.ValueGenerated = ValueGenerated.Never;
                    property.SetBeforeSaveBehavior(PropertySaveBehavior.Save);
                    property.SetAfterSaveBehavior(PropertySaveBehavior.Save);
                }
            }

            foreach (var index in entity.GetIndexes())
            {
                RemoveSqlServerAnnotations(index);
                var filter = index.GetFilter();
                if (!string.IsNullOrWhiteSpace(filter))
                {
                    index.SetFilter(ToPostgresFilter(filter));
                }
            }
        }
    }

    private static void RewriteColumnType(IMutableProperty property)
    {
        var columnType = property.GetColumnType();
        if (string.IsNullOrWhiteSpace(columnType))
        {
            return;
        }

        if (columnType.StartsWith("datetime2", StringComparison.OrdinalIgnoreCase))
        {
            property.SetColumnType("timestamp with time zone");
        }
        else if (columnType.Equals("nvarchar(max)", StringComparison.OrdinalIgnoreCase))
        {
            property.SetColumnType("text");
        }
        else if (columnType.StartsWith("time", StringComparison.OrdinalIgnoreCase))
        {
            property.SetColumnType("time without time zone");
        }
    }

    private static string ToPostgresFilter(string filter)
    {
        return filter
            .Replace("[", "\"", StringComparison.Ordinal)
            .Replace("]", "\"", StringComparison.Ordinal)
            .Replace("= 0", "= false", StringComparison.Ordinal)
            .Replace("= 1", "= true", StringComparison.Ordinal)
            .Replace("N'", "'", StringComparison.Ordinal);
    }

    private static void RemoveSqlServerAnnotations(IMutableAnnotatable annotatable)
    {
        foreach (var annotation in annotatable.GetAnnotations().Where(item => item.Name.StartsWith("SqlServer:", StringComparison.Ordinal)).ToList())
        {
            annotatable.RemoveAnnotation(annotation.Name);
        }
    }
}
