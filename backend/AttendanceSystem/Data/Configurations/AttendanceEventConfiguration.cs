using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class AttendanceEventConfiguration : IEntityTypeConfiguration<AttendanceEvent>
{
    public void Configure(EntityTypeBuilder<AttendanceEvent> builder)
    {
        builder.ToTable("AttendanceEvents");

        builder.Property(e => e.Id).HasColumnName("AttendanceEventId");
        builder.Property(e => e.AttendanceId).HasColumnName("AttendanceRecordId");
        builder.Property(e => e.EventType)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToAttendanceEventType)
            .IsRequired();
        builder.Property(e => e.EventTime).HasColumnType("datetime2(3)").IsRequired();
        builder.Property(e => e.Source)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToAttendanceSource)
            .IsRequired();
        builder.Property(e => e.IpAddress).HasMaxLength(FieldLengths.IpAddress);
        builder.Property(e => e.GeoLocation).HasMaxLength(FieldLengths.GeoLocation);
        builder.Property(e => e.DeviceInfo).HasMaxLength(FieldLengths.DeviceInfo);
        builder.Property(e => e.CreatedAt).HasColumnType("datetime2(3)").IsRequired();

        builder.HasIndex(e => new { e.AttendanceId, e.EventTime });

        builder.HasOne(e => e.Attendance)
            .WithMany(a => a.Events)
            .HasForeignKey(e => e.AttendanceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
