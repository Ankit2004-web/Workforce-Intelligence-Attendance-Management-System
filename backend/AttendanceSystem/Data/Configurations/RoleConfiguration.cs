using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.ToTable("Roles");

        builder.Property(e => e.Id).HasColumnName("RoleId");
        builder.ConfigurePublicEntity(hasUpdatedAt: false);

        builder.Property(e => e.RoleCode).HasMaxLength(FieldLengths.CodeLong).IsRequired();
        builder.Property(e => e.RoleName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.Description).HasMaxLength(FieldLengths.Description);

        builder.HasIndex(e => e.RoleCode).IsUnique();
    }
}
