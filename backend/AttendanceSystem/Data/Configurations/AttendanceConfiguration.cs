using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class AttendanceConfiguration : IEntityTypeConfiguration<Attendance>
{
    public void Configure(EntityTypeBuilder<Attendance> builder)
    {
        builder.ToTable("AttendanceRecords");

        builder.Property(e => e.Id).HasColumnName("AttendanceRecordId");
        builder.ConfigurePublicEntity();

        builder.Property(e => e.ShiftId).HasColumnName("ShiftTemplateId");
        builder.Property(e => e.CheckInTime).HasColumnType("datetime2(3)");
        builder.Property(e => e.CheckOutTime).HasColumnType("datetime2(3)");
        builder.Property(e => e.Status)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToAttendanceStatus)
            .HasDefaultValue(AttendanceStatus.Absent)
            .IsRequired();
        builder.Property(e => e.Source)
            .HasMaxLength(30)
            .HasConversion(
                v => v.HasValue ? v.Value.ToDbValue() : null,
                v => v == null ? null : EnumMappings.ToAttendanceSource(v));

        builder.Property(e => e.Notes).HasMaxLength(FieldLengths.Notes);

        builder.Ignore(e => e.WorkDuration);
        builder.Ignore(e => e.HasCheckedIn);
        builder.Ignore(e => e.HasCheckedOut);

        builder.HasIndex(e => new { e.EmployeeId, e.AttendanceDate })
            .IsUnique()
            .IsDescending(false, true);
        builder.HasIndex(e => new { e.AttendanceDate, e.Status })
            .IncludeProperties(e => new { e.EmployeeId, e.WorkMinutes });

        builder.HasOne(e => e.Employee)
            .WithMany(emp => emp.AttendanceRecords)
            .HasForeignKey(e => e.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.Shift)
            .WithMany(s => s.AttendanceRecords)
            .HasForeignKey(e => e.ShiftId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
