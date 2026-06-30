using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Data.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AttendanceSystem.Data.Configurations;

public class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable("Employees");

        builder.Property(e => e.Id).HasColumnName("EmployeeId");
        builder.ConfigurePublicEntity();

        builder.Property(e => e.EmployeeCode).HasMaxLength(FieldLengths.CodeShort).IsRequired();
        builder.Property(e => e.FirstName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.LastName).HasMaxLength(FieldLengths.NameMedium).IsRequired();
        builder.Property(e => e.Email).HasMaxLength(FieldLengths.Email).IsRequired();
        builder.Property(e => e.Phone).HasMaxLength(FieldLengths.Phone);
        builder.Property(e => e.Gender).HasMaxLength(20);
        builder.Property(e => e.JobTitle).HasMaxLength(FieldLengths.NameMedium);
        builder.Property(e => e.EmploymentStatus)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToEmploymentStatus)
            .HasDefaultValue(EmploymentStatus.Active)
            .IsRequired();
        builder.Property(e => e.EmploymentType)
            .HasEnumConversion(EnumMappings.ToDbValue, EnumMappings.ToEmploymentType)
            .HasDefaultValue(EmploymentType.FullTime)
            .IsRequired();

        builder.HasOne(e => e.WorkingShiftTemplate)
            .WithMany()
            .HasForeignKey(e => e.WorkingShiftTemplateId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.Ignore(e => e.FullName);

        builder.ConfigureSoftDeletable();

        builder.HasIndex(e => e.EmployeeCode).IsUnique();
        builder.HasIndex(e => e.Email).IsUnique();
        builder.HasIndex(e => e.UserId).IsUnique();
        builder.HasIndex(e => e.DepartmentId).HasFilter("[IsDeleted] = 0");
        builder.HasIndex(e => e.ManagerId).HasFilter("[IsDeleted] = 0");
        builder.HasIndex(e => e.LocationId).HasFilter("[IsDeleted] = 0");
        builder.HasIndex(e => e.EmploymentStatus).HasFilter("[IsDeleted] = 0");

        builder.HasOne(e => e.Department)
            .WithMany(d => d.Employees)
            .HasForeignKey(e => e.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.Location)
            .WithMany(l => l.Employees)
            .HasForeignKey(e => e.LocationId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(e => e.Manager)
            .WithMany(m => m.DirectReports)
            .HasForeignKey(e => e.ManagerId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
