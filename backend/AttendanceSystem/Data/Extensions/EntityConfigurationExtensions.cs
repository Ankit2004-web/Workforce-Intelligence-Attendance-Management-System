using System.Linq.Expressions;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Helpers.Constants;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace AttendanceSystem.Data.Extensions;

internal static class EntityConfigurationExtensions
{
    public static PropertyBuilder<TEnum> HasEnumConversion<TEnum>(
        this PropertyBuilder<TEnum> property,
        Func<TEnum, string> toDb,
        Func<string, TEnum> fromDb)
        where TEnum : struct, Enum
    {
        return property.HasConversion(new ValueConverter<TEnum, string>(
            value => toDb(value),
            value => fromDb(value)));
    }

    public static void ConfigurePublicEntity<T>(
        this EntityTypeBuilder<T> builder,
        bool hasUpdatedAt = true,
        bool hasCreatedAt = true)
        where T : PublicEntity
    {
        builder.Property(e => e.Id).ValueGeneratedOnAdd();
        builder.Property(e => e.PublicId).IsRequired();

        if (hasCreatedAt)
        {
            builder.Property(e => e.CreatedAt).HasColumnType("datetime2(3)").IsRequired();
        }
        else
        {
            builder.Ignore(e => e.CreatedAt);
        }

        if (hasUpdatedAt)
        {
            builder.Property(e => e.UpdatedAt).HasColumnType("datetime2(3)");
        }
        else
        {
            builder.Ignore(e => e.UpdatedAt);
        }

        builder.Property(e => e.RowVersion).IsRowVersion();
        builder.HasIndex(e => e.PublicId).IsUnique();
    }

    public static IndexBuilder<TEntity> SqlServerInclude<TEntity>(
        this IndexBuilder<TEntity> index,
        Expression<Func<TEntity, object?>> includeExpression)
    {
        return SqlServerIndexBuilderExtensions.IncludeProperties(index, includeExpression);
    }

    public static void ConfigureSoftDeletable<T>(this EntityTypeBuilder<T> builder)
        where T : class, ISoftDeletable
    {
        builder.Property(e => e.IsDeleted).HasDefaultValue(false).IsRequired();
        builder.HasQueryFilter(e => !e.IsDeleted);
    }
}
