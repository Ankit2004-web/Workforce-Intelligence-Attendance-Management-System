using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class LeaveBalanceConfiguration : IEntityTypeConfiguration<LeaveBalance>
{
    public void Configure(EntityTypeBuilder<LeaveBalance> builder)
    {
        builder.ToTable("LeaveBalances");

        builder.Property(e => e.Id).HasColumnName("LeaveBalanceId");
        builder.Property(e => e.EntitledDays).HasColumnType("decimal(5,1)").IsRequired();
        builder.Property(e => e.UsedDays).HasColumnType("decimal(5,1)").IsRequired();
        builder.Property(e => e.PendingDays).HasColumnType("decimal(5,1)").IsRequired();
        builder.Property(e => e.CarriedForwardDays).HasColumnType("decimal(5,1)").IsRequired();
        builder.Property(e => e.UpdatedAt).HasColumnType("datetime2(3)").IsRequired();
        builder.Property(e => e.RowVersion).IsRowVersion();

        builder.Ignore(e => e.AvailableDays);
        builder.Ignore(e => e.TotalEntitlement);

        builder.HasIndex(e => new { e.EmployeeId, e.LeaveTypeId, e.BalanceYear }).IsUnique();
        builder.HasIndex(e => new { e.EmployeeId, e.BalanceYear })
            .IncludeProperties(e => new { e.LeaveTypeId, e.EntitledDays, e.UsedDays });

        builder.HasOne(e => e.Employee)
            .WithMany(emp => emp.LeaveBalances)
            .HasForeignKey(e => e.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.LeaveType)
            .WithMany(lt => lt.LeaveBalances)
            .HasForeignKey(e => e.LeaveTypeId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
