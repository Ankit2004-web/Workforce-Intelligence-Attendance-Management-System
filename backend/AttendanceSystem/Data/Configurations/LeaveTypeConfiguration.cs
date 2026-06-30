using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class LeaveTypeConfiguration : IEntityTypeConfiguration<LeaveType>
{
    public void Configure(EntityTypeBuilder<LeaveType> builder)
    {
        builder.ToTable("LeaveTypes");

        builder.Property(e => e.Id).HasColumnName("LeaveTypeId");
        builder.Property(e => e.LeaveTypeCode).HasMaxLength(FieldLengths.CodeMedium).IsRequired();
        builder.Property(e => e.LeaveTypeName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.MaxDaysPerYear).HasColumnType("decimal(5,1)");

        builder.HasIndex(e => e.LeaveTypeCode).IsUnique();
    }
}
