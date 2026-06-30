using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class DepartmentConfiguration : IEntityTypeConfiguration<Department>
{
    public void Configure(EntityTypeBuilder<Department> builder)
    {
        builder.ToTable("Departments");

        builder.Property(e => e.Id).HasColumnName("DepartmentId");
        builder.ConfigurePublicEntity();

        builder.Property(e => e.DepartmentCode).HasMaxLength(FieldLengths.CodeShort).IsRequired();
        builder.Property(e => e.DepartmentName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.Description).HasMaxLength(FieldLengths.Description);

        builder.ConfigureSoftDeletable();

        builder.HasIndex(e => e.DepartmentCode).IsUnique();
    }
}
