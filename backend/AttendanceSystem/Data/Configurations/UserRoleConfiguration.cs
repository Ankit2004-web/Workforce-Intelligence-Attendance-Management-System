using AttendanceSystem.Data.Extensions;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class UserRoleConfiguration : IEntityTypeConfiguration<UserRole>
{
    public void Configure(EntityTypeBuilder<UserRole> builder)
    {
        builder.ToTable("UserRoles");

        builder.Property(e => e.Id).HasColumnName("UserRoleId");
        builder.Property(e => e.AssignedAt).HasColumnType("datetime2(3)").IsRequired();

        builder.HasIndex(e => new { e.UserId, e.IsActive })
            .SqlServerInclude(e => new { e.RoleId, e.EffectiveFrom, e.EffectiveTo });

        builder.HasIndex(e => e.RoleId).SqlServerInclude(e => new { e.UserId });

        builder.HasOne(e => e.User)
            .WithMany(u => u.UserRoles)
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.Role)
            .WithMany(r => r.UserRoles)
            .HasForeignKey(e => e.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
