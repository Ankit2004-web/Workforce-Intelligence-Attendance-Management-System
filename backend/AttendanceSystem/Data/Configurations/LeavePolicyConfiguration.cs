using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class LeavePolicyConfiguration : IEntityTypeConfiguration<LeavePolicy>
{
    public void Configure(EntityTypeBuilder<LeavePolicy> builder)
    {
        builder.ToTable("LeavePolicies");
        builder.Property(p => p.Id).HasColumnName("LeavePolicyId");
        builder.Property(p => p.CarryForwardRules).HasMaxLength(1000);
        builder.Property(p => p.Status).HasMaxLength(20).IsRequired();
        builder.HasMany(p => p.Rules).WithOne(r => r.LeavePolicy).HasForeignKey(r => r.LeavePolicyId);
    }
}

public class LeavePolicyRuleConfiguration : IEntityTypeConfiguration<LeavePolicyRule>
{
    public void Configure(EntityTypeBuilder<LeavePolicyRule> builder)
    {
        builder.ToTable("LeavePolicyRules");
        builder.Property(r => r.Id).HasColumnName("LeavePolicyRuleId");
        builder.Property(r => r.LeaveTypeCode).HasMaxLength(50).IsRequired();
        builder.Property(r => r.LeaveTypeName).HasMaxLength(100).IsRequired();
        builder.Property(r => r.MaxDaysPerYear).HasPrecision(5, 1);
    }
}
