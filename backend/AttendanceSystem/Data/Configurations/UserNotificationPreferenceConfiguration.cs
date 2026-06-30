using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class UserNotificationPreferenceConfiguration : IEntityTypeConfiguration<UserNotificationPreference>
{
    public void Configure(EntityTypeBuilder<UserNotificationPreference> builder)
    {
        builder.ToTable("UserNotificationPreferences");

        builder.Property(e => e.Id)
            .HasColumnName("UserNotificationPreferenceId")
            .ValueGeneratedOnAdd();
        builder.Property(e => e.PreferenceKey).HasMaxLength(FieldLengths.CodeLong).IsRequired();
        builder.Property(e => e.Frequency).HasMaxLength(FieldLengths.CodeMedium).IsRequired();
        builder.Property(e => e.UpdatedAt).HasColumnType("datetime2(3)").IsRequired();
        builder.Ignore(e => e.UpdatedByUserId);

        builder.HasIndex(e => new { e.UserId, e.PreferenceKey }).IsUnique();

        builder.HasOne(e => e.User)
            .WithMany(u => u.NotificationPreferences)
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
