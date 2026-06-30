using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class LeaveApprovalStepConfiguration : IEntityTypeConfiguration<LeaveApprovalStep>
{
    public void Configure(EntityTypeBuilder<LeaveApprovalStep> builder)
    {
        builder.ToTable("LeaveApprovalSteps");

        builder.Property(e => e.Id).HasColumnName("LeaveApprovalStepId");
        builder.Property(e => e.Status)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToLeaveApprovalStepStatus)
            .HasDefaultValue(LeaveApprovalStepStatus.Pending)
            .IsRequired();
        builder.Property(e => e.ActionAt).HasColumnType("datetime2(3)");
        builder.Property(e => e.Comments).HasMaxLength(FieldLengths.Notes);

        builder.HasIndex(e => new { e.LeaveRequestId, e.ApprovalLevel }).IsUnique();

        builder.HasOne(e => e.LeaveRequest)
            .WithMany(r => r.ApprovalSteps)
            .HasForeignKey(e => e.LeaveRequestId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.ApproverUser)
            .WithMany()
            .HasForeignKey(e => e.ApproverUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
