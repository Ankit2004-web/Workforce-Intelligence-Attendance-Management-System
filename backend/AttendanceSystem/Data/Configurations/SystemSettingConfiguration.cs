using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class SystemSettingConfiguration : IEntityTypeConfiguration<SystemSetting>
{
    public void Configure(EntityTypeBuilder<SystemSetting> builder)
    {
        builder.ToTable("SystemSettings");

        builder.Property(e => e.Id).HasColumnName("SystemSettingId");
        builder.Property(e => e.SettingKey).HasMaxLength(100).IsRequired();
        builder.Property(e => e.SettingValue).IsRequired();
        builder.Property(e => e.SettingGroup).HasMaxLength(50).IsRequired();
        builder.Property(e => e.DataType).HasMaxLength(20).HasDefaultValue("String");
        builder.Property(e => e.Description).HasMaxLength(FieldLengths.Description);
        builder.Property(e => e.UpdatedAt).HasColumnType("datetime2(3)").IsRequired();

        builder.HasIndex(e => e.SettingKey).IsUnique();
        builder.HasIndex(e => e.SettingGroup);
    }
}
