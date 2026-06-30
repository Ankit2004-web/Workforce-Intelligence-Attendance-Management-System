using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.ToTable("Notifications");

        builder.Property(e => e.Id).HasColumnName("NotificationId");
        builder.Property(e => e.PublicId).IsRequired();
        builder.Property(e => e.CreatedAt).HasColumnType("datetime2(3)").IsRequired();

        builder.Property(e => e.Title).HasMaxLength(FieldLengths.NameExtended).IsRequired();
        builder.Property(e => e.Message).HasMaxLength(2000).IsRequired();
        builder.Property(e => e.Channel)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToNotificationChannel)
            .HasDefaultValue(NotificationChannel.InApp)
            .IsRequired();
        builder.Property(e => e.Status)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToNotificationDeliveryStatus)
            .HasDefaultValue(NotificationDeliveryStatus.Unread)
            .IsRequired();
        builder.Property(e => e.ModuleRoute).HasMaxLength(FieldLengths.ModuleRoute);
        builder.Property(e => e.RelatedEntityType).HasMaxLength(FieldLengths.CodeLong);
        builder.Property(e => e.ReadAt).HasColumnType("datetime2(3)");

        builder.Ignore(e => e.IsUnread);

        builder.HasIndex(e => e.PublicId).IsUnique();
        builder.HasIndex(e => new { e.RecipientUserId, e.Status, e.CreatedAt }).IsDescending(false, false, true);
        builder.HasIndex(e => new { e.Channel, e.CreatedAt }).IsDescending(false, true);

        builder.HasOne(e => e.RecipientUser)
            .WithMany(u => u.Notifications)
            .HasForeignKey(e => e.RecipientUserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.NotificationType)
            .WithMany(t => t.Notifications)
            .HasForeignKey(e => e.NotificationTypeId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
