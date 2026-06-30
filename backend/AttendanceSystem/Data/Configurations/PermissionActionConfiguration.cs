using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class PermissionActionConfiguration : IEntityTypeConfiguration<PermissionAction>
{
    public void Configure(EntityTypeBuilder<PermissionAction> builder)
    {
        builder.ToTable("PermissionActions");

        builder.Property(e => e.Id).HasColumnName("PermissionActionId");
        builder.Property(e => e.ActionCode).HasMaxLength(20).IsRequired();
        builder.Property(e => e.ActionName).HasMaxLength(FieldLengths.NameShort).IsRequired();

        builder.HasIndex(e => e.ActionCode).IsUnique();
    }
}
