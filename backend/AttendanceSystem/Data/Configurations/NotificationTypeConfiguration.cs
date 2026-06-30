using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class NotificationTypeConfiguration : IEntityTypeConfiguration<NotificationType>
{
    public void Configure(EntityTypeBuilder<NotificationType> builder)
    {
        builder.ToTable("NotificationTypes");

        builder.Property(e => e.Id).HasColumnName("NotificationTypeId");
        builder.Property(e => e.TypeCode).HasMaxLength(FieldLengths.CodeLong).IsRequired();
        builder.Property(e => e.TypeName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.Category)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToNotificationCategory)
            .IsRequired();
        builder.Property(e => e.ModuleReference).HasMaxLength(FieldLengths.CodeLong);

        builder.HasIndex(e => e.TypeCode).IsUnique();
    }
}
