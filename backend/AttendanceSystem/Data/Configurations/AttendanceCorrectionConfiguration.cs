using AttendanceSystem.Data.Extensions;
using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class AttendanceCorrectionConfiguration : IEntityTypeConfiguration<AttendanceCorrection>
{
    public void Configure(EntityTypeBuilder<AttendanceCorrection> builder)
    {
        builder.ToTable("AttendanceCorrections");

        builder.Property(e => e.Id).HasColumnName("AttendanceCorrectionId");
        builder.ConfigurePublicEntity(hasUpdatedAt: false, hasCreatedAt: false);
        builder.Ignore(e => e.RowVersion);

        builder.Property(e => e.RequestedChange).HasMaxLength(FieldLengths.Description).IsRequired();
        builder.Property(e => e.Reason).HasMaxLength(FieldLengths.Reason);
        builder.Property(e => e.Status)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToAttendanceCorrectionStatus)
            .HasDefaultValue(AttendanceCorrectionStatus.Pending)
            .IsRequired();
        builder.Property(e => e.SubmittedAt).HasColumnType("datetime2(3)").IsRequired();
        builder.Property(e => e.ReviewedAt).HasColumnType("datetime2(3)");
        builder.Property(e => e.ReviewComments).HasMaxLength(FieldLengths.Notes);

        builder.HasIndex(e => e.Status).IncludeProperties(e => new { e.AttendanceRecordId, e.SubmittedAt });

        builder.HasOne(e => e.AttendanceRecord)
            .WithMany(a => a.Corrections)
            .HasForeignKey(e => e.AttendanceRecordId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.RequestedByUser)
            .WithMany(u => u.RequestedAttendanceCorrections)
            .HasForeignKey(e => e.RequestedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.ReviewedByUser)
            .WithMany(u => u.ReviewedAttendanceCorrections)
            .HasForeignKey(e => e.ReviewedByUserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
