using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.ToTable("AuditLogs");

        builder.Property(e => e.Id).HasColumnName("AuditLogId");
        builder.Property(e => e.EventTime).HasColumnType("datetime2(3)").IsRequired();
        builder.Property(e => e.Action).HasMaxLength(FieldLengths.CodeLong).IsRequired();
        builder.Property(e => e.EntityType).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.IpAddress).HasMaxLength(FieldLengths.IpAddress);
        builder.Property(e => e.UserAgent).HasMaxLength(FieldLengths.UserAgent);

        builder.HasIndex(e => e.EventTime).IsDescending();
        builder.HasIndex(e => new { e.UserId, e.EventTime }).IsDescending(false, true);
        builder.HasIndex(e => new { e.EntityType, e.EntityId, e.EventTime }).IsDescending(false, false, true);

        builder.HasOne(e => e.User)
            .WithMany(u => u.AuditLogs)
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
