using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class PermissionConfiguration : IEntityTypeConfiguration<Permission>
{
    public void Configure(EntityTypeBuilder<Permission> builder)
    {
        builder.ToTable("Permissions");

        builder.Property(e => e.Id).HasColumnName("PermissionId");

        builder.Ignore(e => e.PermissionKey);

        builder.HasIndex(e => new { e.ModuleId, e.PermissionActionId }).IsUnique();

        builder.HasOne(e => e.Module)
            .WithMany(m => m.Permissions)
            .HasForeignKey(e => e.ModuleId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.PermissionAction)
            .WithMany(a => a.Permissions)
            .HasForeignKey(e => e.PermissionActionId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
