using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class LocationConfiguration : IEntityTypeConfiguration<Location>
{
    public void Configure(EntityTypeBuilder<Location> builder)
    {
        builder.ToTable("Locations");

        builder.Property(e => e.Id).HasColumnName("LocationId");
        builder.ConfigurePublicEntity(hasUpdatedAt: false);

        builder.Property(e => e.LocationCode).HasMaxLength(FieldLengths.CodeShort).IsRequired();
        builder.Property(e => e.LocationName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.TimeZoneId).HasMaxLength(FieldLengths.TimeZoneId).HasDefaultValue("UTC").IsRequired();

        builder.ConfigureSoftDeletable();

        builder.HasIndex(e => e.LocationCode).IsUnique();
    }
}
