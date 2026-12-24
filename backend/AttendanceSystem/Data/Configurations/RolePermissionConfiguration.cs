using AttendanceSystem.Data.Extensions;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class RolePermissionConfiguration : IEntityTypeConfiguration<RolePermission>
{
    public void Configure(EntityTypeBuilder<RolePermission> builder)
    {
        builder.ToTable("RolePermissions");

        builder.Property(e => e.Id).HasColumnName("RolePermissionId");
        builder.Property(e => e.CreatedAt).HasColumnType("datetime2(3)").IsRequired();

        builder.HasIndex(e => e.RoleId).SqlServerInclude(e => new { e.PermissionId, e.IsGranted });

        builder.HasIndex(e => new { e.RoleId, e.PermissionId }).IsUnique();

        builder.HasOne(e => e.Role)
            .WithMany(r => r.RolePermissions)
            .HasForeignKey(e => e.RoleId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.Permission)
            .WithMany(p => p.RolePermissions)
            .HasForeignKey(e => e.PermissionId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
