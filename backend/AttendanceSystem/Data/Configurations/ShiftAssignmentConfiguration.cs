using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class ShiftAssignmentConfiguration : IEntityTypeConfiguration<ShiftAssignment>
{
    public void Configure(EntityTypeBuilder<ShiftAssignment> builder)
    {
        builder.ToTable("ShiftAssignments");

        builder.Property(e => e.Id).HasColumnName("ShiftAssignmentId");
        builder.ConfigurePublicEntity(hasUpdatedAt: false);

        builder.Property(e => e.ShiftId).HasColumnName("ShiftTemplateId");
        builder.Property(e => e.Notes).HasMaxLength(FieldLengths.Notes);

        builder.HasIndex(e => new { e.EmployeeId, e.EffectiveFrom, e.EffectiveTo })
            .HasFilter("[IsActive] = 1");

        builder.HasIndex(e => e.ShiftId)
            .HasFilter("[IsActive] = 1");

        builder.HasOne(e => e.Employee)
            .WithMany(emp => emp.ShiftAssignments)
            .HasForeignKey(e => e.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.Shift)
            .WithMany(s => s.Assignments)
            .HasForeignKey(e => e.ShiftId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.AssignedByUser)
            .WithMany(u => u.AssignedShifts)
            .HasForeignKey(e => e.AssignedByUserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
