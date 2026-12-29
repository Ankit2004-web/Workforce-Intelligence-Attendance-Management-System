using AttendanceSystem.Configuration;
using AttendanceSystem.Data;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Shifts;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class ShiftService(
    IShiftRepository shiftRepository,
    IEmployeeRepository employeeRepository,
    IUserRepository userRepository,
    IRepository<ShiftAssignment> shiftAssignmentRepository,
    IUnitOfWork unitOfWork,
    ApplicationDbContext database,
    ILogger<ShiftService> logger) : IShiftService
{
    public async Task<Result<IReadOnlyList<ShiftDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var shifts = await shiftRepository.Query()
                .Where(s => s.IsActive)
                .OrderBy(s => s.StartTime)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<ShiftDto>>.Success(shifts.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve Newmark shift templates");
            return Result<IReadOnlyList<ShiftDto>>.Failure("Unable to retrieve shift schedules.");
        }
    }

    public async Task<Result<ShiftDto>> GetByPublicIdAsync(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var shift = await shiftRepository.GetByPublicIdAsync(publicId, cancellationToken);
            if (shift is null)
            {
                return Result<ShiftDto>.Failure(
                    "Shift not found. Example: General Shift (9 AM – 6 PM IST) for Bengaluru DC.");
            }

            return Result<ShiftDto>.Success(DtoMappers.ToDto(shift));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve shift {PublicId}", publicId);
            return Result<ShiftDto>.Failure("Unable to retrieve shift details.");
        }
    }

    public async Task<Result<IReadOnlyList<ShiftAssignmentDto>>> GetAssignmentsAsync(
        DateOnly from,
        DateOnly to,
        Guid? departmentPublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await WorkforceContinuity.EnsureAsync(database, DateTime.UtcNow, cancellationToken);
            var query = shiftAssignmentRepository.Query()
                .Include(sa => sa.Employee)
                .Include(sa => sa.Shift)
                .Where(sa => sa.IsActive && sa.EffectiveFrom <= to && (sa.EffectiveTo == null || sa.EffectiveTo >= from));

            if (departmentPublicId.HasValue)
            {
                query = query.Where(sa => sa.Employee.Department.PublicId == departmentPublicId.Value);
            }

            var assignments = await query
                .OrderBy(sa => sa.EffectiveFrom)
                .ThenBy(sa => sa.Employee.EmployeeCode)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<ShiftAssignmentDto>>.Success(assignments.Select(ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load shift assignments");
            return Result<IReadOnlyList<ShiftAssignmentDto>>.Failure("Unable to retrieve shift assignments.");
        }
    }

    public async Task<Result<ShiftAssignmentDto>> CreateAssignmentAsync(
        CreateShiftAssignmentDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(request.EmployeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<ShiftAssignmentDto>.Failure("Employee not found.");
            }

            var shift = await shiftRepository.GetByPublicIdAsync(request.ShiftPublicId, cancellationToken);
            if (shift is null)
            {
                return Result<ShiftAssignmentDto>.Failure("Shift template not found.");
            }

            long? assignedByUserId = null;
            if (request.AssignedByUserPublicId.HasValue)
            {
                var user = await userRepository.GetByPublicIdAsync(request.AssignedByUserPublicId.Value, cancellationToken);
                if (user is null)
                {
                    return Result<ShiftAssignmentDto>.Failure("Assigned by user not found.");
                }

                assignedByUserId = user.Id;
            }

            var assignment = new ShiftAssignment
            {
                PublicId = Guid.NewGuid(),
                EmployeeId = employee.Id,
                ShiftId = shift.Id,
                EffectiveFrom = request.EffectiveFrom,
                EffectiveTo = request.EffectiveTo,
                AssignedByUserId = assignedByUserId,
                Notes = request.Notes?.Trim(),
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await shiftAssignmentRepository.AddAsync(assignment, cancellationToken);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await shiftAssignmentRepository.Query()
                .Include(sa => sa.Employee)
                .Include(sa => sa.Shift)
                .FirstOrDefaultAsync(sa => sa.Id == assignment.Id, cancellationToken);

            return Result<ShiftAssignmentDto>.Success(ToDto(loaded!));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create shift assignment");
            return Result<ShiftAssignmentDto>.Failure("Unable to create shift assignment.");
        }
    }

    public async Task<Result<IReadOnlyList<ShiftCalendarItemDto>>> GetCalendarAsync(
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var assignmentsResult = await GetAssignmentsAsync(from, to, null, cancellationToken);
            if (!assignmentsResult.IsSuccess)
            {
                return Result<IReadOnlyList<ShiftCalendarItemDto>>.Failure(assignmentsResult.Errors);
            }

            var calendarItems = new List<ShiftCalendarItemDto>();
            foreach (var assignment in assignmentsResult.Value!)
            {
                var end = assignment.EffectiveTo ?? to;
                if (end > to)
                {
                    end = to;
                }

                var date = assignment.EffectiveFrom < from ? from : assignment.EffectiveFrom;
                while (date <= end)
                {
                    calendarItems.Add(new ShiftCalendarItemDto
                    {
                        Date = date,
                        EmployeePublicId = assignment.EmployeePublicId,
                        EmployeeName = assignment.EmployeeName,
                        EmployeeCode = assignment.EmployeeCode,
                        ShiftPublicId = assignment.ShiftPublicId,
                        ShiftTemplateName = assignment.ShiftTemplateName
                    });

                    date = date.AddDays(1);
                }
            }

            return Result<IReadOnlyList<ShiftCalendarItemDto>>.Success(
                calendarItems.OrderBy(c => c.Date).ThenBy(c => c.EmployeeCode).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load shift calendar");
            return Result<IReadOnlyList<ShiftCalendarItemDto>>.Failure("Unable to retrieve shift calendar.");
        }
    }

    private static ShiftAssignmentDto ToDto(ShiftAssignment assignment)
    {
        return new ShiftAssignmentDto
        {
            PublicId = assignment.PublicId,
            EmployeePublicId = assignment.Employee.PublicId,
            EmployeeName = assignment.Employee.FullName,
            EmployeeCode = assignment.Employee.EmployeeCode,
            ShiftPublicId = assignment.Shift.PublicId,
            ShiftTemplateCode = assignment.Shift.TemplateCode,
            ShiftTemplateName = assignment.Shift.TemplateName,
            EffectiveFrom = assignment.EffectiveFrom,
            EffectiveTo = assignment.EffectiveTo,
            IsActive = assignment.IsActive
        };
    }
}
