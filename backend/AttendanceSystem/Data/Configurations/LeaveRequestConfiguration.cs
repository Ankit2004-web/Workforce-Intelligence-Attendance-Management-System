using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class LeaveRequestConfiguration : IEntityTypeConfiguration<LeaveRequest>
{
    public void Configure(EntityTypeBuilder<LeaveRequest> builder)
    {
        builder.ToTable("LeaveRequests");

        builder.Property(e => e.Id).HasColumnName("LeaveRequestId");
        builder.ConfigurePublicEntity(hasUpdatedAt: false, hasCreatedAt: false);

        builder.Property(e => e.TotalDays).HasColumnType("decimal(5,1)").IsRequired();
        builder.Property(e => e.Reason).HasMaxLength(FieldLengths.Reason);
        builder.Property(e => e.Status)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToLeaveRequestStatus)
            .HasDefaultValue(LeaveRequestStatus.Pending)
            .IsRequired();
        builder.Property(e => e.SubmittedAt).HasColumnType("datetime2(3)").IsRequired();
        builder.Property(e => e.ApprovedAt).HasColumnType("datetime2(3)");
        builder.Property(e => e.RejectionReason).HasMaxLength(FieldLengths.Notes);

        builder.Ignore(e => e.IsPending);
        builder.Ignore(e => e.IsApproved);
        builder.Ignore(e => e.DurationInCalendarDays);

        builder.HasIndex(e => new { e.EmployeeId, e.StartDate }).IsDescending(false, true);
        builder.HasIndex(e => e.Status).IncludeProperties(e => new { e.EmployeeId, e.LeaveTypeId, e.SubmittedAt });
        builder.HasIndex(e => new { e.StartDate, e.EndDate })
            .HasFilter("[Status] IN (N'Pending', N'Approved')");

        builder.HasOne(e => e.Employee)
            .WithMany(emp => emp.LeaveRequests)
            .HasForeignKey(e => e.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.LeaveType)
            .WithMany(lt => lt.LeaveRequests)
            .HasForeignKey(e => e.LeaveTypeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.ApprovedByUser)
            .WithMany(u => u.ApprovedLeaveRequests)
            .HasForeignKey(e => e.ApprovedByUserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
