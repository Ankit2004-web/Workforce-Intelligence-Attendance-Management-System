using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users");

        builder.Property(e => e.Id).HasColumnName("UserId");
        builder.ConfigurePublicEntity();

        builder.Property(e => e.Username).HasMaxLength(FieldLengths.Username).IsRequired();
        builder.Property(e => e.Email).HasMaxLength(FieldLengths.Email).IsRequired();
        builder.Property(e => e.PasswordHash).HasMaxLength(FieldLengths.PasswordHash).IsRequired();
        builder.Property(e => e.PasswordSalt).HasMaxLength(FieldLengths.PasswordSalt);
        builder.Property(e => e.FirstName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.LastName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.Phone).HasMaxLength(FieldLengths.Phone);
        builder.Property(e => e.ProfilePictureUrl).HasColumnType("nvarchar(max)");
        builder.Property(e => e.Status)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToUserStatus)
            .HasDefaultValue(UserStatus.Active)
            .IsRequired();
        builder.Property(e => e.LastLoginAt).HasColumnType("datetime2(3)");
        builder.Property(e => e.LockedUntil).HasColumnType("datetime2(3)");

        builder.Ignore(e => e.FullName);

        builder.ConfigureSoftDeletable();

        builder.HasIndex(e => e.Username).IsUnique();
        builder.HasIndex(e => e.Email).IsUnique();
        builder.HasIndex(e => e.Status).HasFilter("[IsDeleted] = 0");
        builder.HasIndex(e => e.LastLoginAt).IsDescending().HasFilter("[IsDeleted] = 0");

        builder.HasOne(e => e.Employee)
            .WithOne(e => e.User)
            .HasForeignKey<Employee>(e => e.UserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
