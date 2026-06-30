using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class ModuleConfiguration : IEntityTypeConfiguration<Module>
{
    public void Configure(EntityTypeBuilder<Module> builder)
    {
        builder.ToTable("Modules");

        builder.Property(e => e.Id).HasColumnName("ModuleId");
        builder.Property(e => e.ModuleCode).HasMaxLength(FieldLengths.CodeLong).IsRequired();
        builder.Property(e => e.ModuleName).HasMaxLength(FieldLengths.NameMedium).IsRequired();

        builder.HasIndex(e => e.ModuleCode).IsUnique();
    }
}
