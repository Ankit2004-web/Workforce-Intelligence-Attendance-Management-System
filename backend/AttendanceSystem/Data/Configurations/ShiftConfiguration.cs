using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class ShiftConfiguration : IEntityTypeConfiguration<Shift>
{
    public void Configure(EntityTypeBuilder<Shift> builder)
    {
        builder.ToTable("ShiftTemplates");

        builder.Property(e => e.Id).HasColumnName("ShiftTemplateId");
        builder.ConfigurePublicEntity(hasUpdatedAt: false);

        builder.Property(e => e.TemplateCode).HasMaxLength(FieldLengths.CodeMedium).IsRequired();
        builder.Property(e => e.TemplateName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.StartTime).HasColumnType("time(0)").IsRequired();
        builder.Property(e => e.EndTime).HasColumnType("time(0)").IsRequired();
        builder.Property(e => e.ColorHex).HasMaxLength(FieldLengths.ColorHex);

        builder.Ignore(e => e.ScheduledDuration);

        builder.HasIndex(e => e.TemplateCode).IsUnique();
    }
}
