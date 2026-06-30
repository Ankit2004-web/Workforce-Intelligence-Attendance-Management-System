using AttendanceEntity = AttendanceSystem.Models.Entities.Attendance;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Attendance;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class AttendanceService(
    IEmployeeRepository employeeRepository,
    IAttendanceRepository attendanceRepository,
    ILeaveRequestRepository leaveRequestRepository,
    IRepository<AttendanceEvent> attendanceEventRepository,
    IUnitOfWork unitOfWork,
    ILogger<AttendanceService> logger) : IAttendanceService
{
    public async Task<Result<AttendanceDto>> CheckInAsync(
        CheckInDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await LoadEmployeeWithWorkDetailsAsync(request.EmployeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<AttendanceDto>.Failure(
                    "Employee not found. Use a valid Newmark employee profile e.g. NWM-BLR-1001.");
            }

            var attendanceDate = DateOnly.FromDateTime(request.CheckInTime);

            if (CompanyWorkPolicy.IsWeeklyOff(attendanceDate))
            {
                return Result<AttendanceDto>.Failure(
                    "Attendance is not required on Saturday and Sunday. These are weekly off days.");
            }

            if (await leaveRequestRepository.HasApprovedLeaveOnDateAsync(
                    employee.Id, attendanceDate, cancellationToken))
            {
                return Result<AttendanceDto>.Failure(
                    "Attendance is disabled while you are on approved leave for this date.");
            }

            var record = await attendanceRepository.GetByEmployeeAndDateAsync(
                employee.Id, attendanceDate, cancellationToken);

            if (record?.CheckInTime is not null)
            {
                return Result<AttendanceDto>.Failure(
                    $"Check-in already recorded for {attendanceDate:dd-MMM-yyyy} at Newmark.");
            }

            if (record is null)
            {
                record = new AttendanceEntity
                {
                    PublicId = Guid.NewGuid(),
                    EmployeeId = employee.Id,
                    AttendanceDate = attendanceDate,
                    CreatedAt = DateTime.UtcNow
                };
                await attendanceRepository.AddAsync(record, cancellationToken);
            }

            var checkInLocal = TimeOnly.FromDateTime(request.CheckInTime);
            var (shiftStart, graceEnd) = CompanyWorkPolicy.ResolveShiftSchedule(employee);
            var isLate = checkInLocal > graceEnd;
            var lateMinutes = isLate
                ? (int)Math.Max(0, (checkInLocal - shiftStart).TotalMinutes)
                : 0;

            record.CheckInTime = request.CheckInTime;
            record.Status = isLate ? AttendanceStatus.Late : AttendanceStatus.Present;
            record.LateMinutes = lateMinutes;
            record.Source = AttendanceSource.Mobile;
            record.Notes = request.LocationNote;
            record.UpdatedAt = DateTime.UtcNow;

            await unitOfWork.SaveChangesAsync(cancellationToken);

            await attendanceEventRepository.AddAsync(new AttendanceEvent
            {
                AttendanceId = record.Id,
                EventType = AttendanceEventType.CheckIn,
                EventTime = request.CheckInTime,
                Source = AttendanceSource.Mobile,
                DeviceInfo = request.DeviceInfo,
                CreatedAt = DateTime.UtcNow
            }, cancellationToken);

            attendanceRepository.Update(record);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await LoadAttendanceDto(record.PublicId, cancellationToken);
            logger.LogInformation(
                "Check-in recorded for {EmployeeCode} at Newmark on {Date}",
                employee.EmployeeCode,
                attendanceDate);

            return Result<AttendanceDto>.Success(loaded!);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Check-in failed for employee {EmployeePublicId}", request.EmployeePublicId);
            return Result<AttendanceDto>.Failure("Unable to record check-in.");
        }
    }

    public async Task<Result<AttendanceDto>> CheckOutAsync(
        CheckOutDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(request.EmployeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<AttendanceDto>.Failure("Employee not found.");
            }

            var attendanceDate = DateOnly.FromDateTime(request.CheckOutTime);

            if (CompanyWorkPolicy.IsWeeklyOff(attendanceDate))
            {
                return Result<AttendanceDto>.Failure(
                    "Attendance is not required on Saturday and Sunday. These are weekly off days.");
            }

            if (await leaveRequestRepository.HasApprovedLeaveOnDateAsync(
                    employee.Id, attendanceDate, cancellationToken))
            {
                return Result<AttendanceDto>.Failure(
                    "Attendance is disabled while you are on approved leave for this date.");
            }

            var record = await attendanceRepository.GetByEmployeeAndDateAsync(
                employee.Id, attendanceDate, cancellationToken);

            if (record is null || record.CheckInTime is null)
            {
                return Result<AttendanceDto>.Failure(
                    "No check-in found for today. Please check in before checking out at Newmark.");
            }

            record = await LoadTodayRecordWithEventsAsync(employee.Id, attendanceDate, cancellationToken)
                ?? record;

            if (record.CheckInTime is not DateTime checkInTime)
            {
                return Result<AttendanceDto>.Failure(
                    "No check-in found for today. Please check in before checking out at Newmark.");
            }

            if (record.CheckOutTime is not null)
            {
                return Result<AttendanceDto>.Failure("Check-out already recorded for today.");
            }

            await CloseActiveBreakIfNeededAsync(record, request.CheckOutTime, request.DeviceInfo, cancellationToken);

            record.CheckOutTime = request.CheckOutTime;
            record.WorkMinutes = (int)Math.Max(
                0,
                (request.CheckOutTime - checkInTime).TotalMinutes - record.BreakMinutes);
            record.UpdatedAt = DateTime.UtcNow;

            await attendanceEventRepository.AddAsync(new AttendanceEvent
            {
                AttendanceId = record.Id,
                EventType = AttendanceEventType.CheckOut,
                EventTime = request.CheckOutTime,
                Source = AttendanceSource.Mobile,
                DeviceInfo = request.DeviceInfo,
                CreatedAt = DateTime.UtcNow
            }, cancellationToken);

            attendanceRepository.Update(record);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await LoadAttendanceDto(record.PublicId, cancellationToken);
            logger.LogInformation("Check-out recorded for {EmployeeCode}", employee.EmployeeCode);
            return Result<AttendanceDto>.Success(loaded!);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Check-out failed for employee {EmployeePublicId}", request.EmployeePublicId);
            return Result<AttendanceDto>.Failure("Unable to record check-out.");
        }
    }

    public async Task<Result<AttendanceDto>> BreakStartAsync(
        BreakActionDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(request.EmployeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<AttendanceDto>.Failure("Employee not found.");
            }

            var attendanceDate = DateOnly.FromDateTime(request.EventTime);

            if (CompanyWorkPolicy.IsWeeklyOff(attendanceDate))
            {
                return Result<AttendanceDto>.Failure(
                    "Attendance is not required on Saturday and Sunday. These are weekly off days.");
            }

            var record = await LoadTodayRecordWithEventsAsync(employee.Id, attendanceDate, cancellationToken);

            if (record is null || record.CheckInTime is null)
            {
                return Result<AttendanceDto>.Failure("Check in before starting a break.");
            }

            if (record.CheckOutTime is not null)
            {
                return Result<AttendanceDto>.Failure("Cannot start a break after check-out.");
            }

            if (HasActiveBreak(record.Events))
            {
                return Result<AttendanceDto>.Failure("Break is already in progress.");
            }

            await attendanceEventRepository.AddAsync(new AttendanceEvent
            {
                AttendanceId = record.Id,
                EventType = AttendanceEventType.BreakStart,
                EventTime = request.EventTime,
                Source = AttendanceSource.Mobile,
                DeviceInfo = request.DeviceInfo,
                CreatedAt = DateTime.UtcNow
            }, cancellationToken);

            record.UpdatedAt = DateTime.UtcNow;
            attendanceRepository.Update(record);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await LoadAttendanceDto(record.PublicId, cancellationToken);
            return Result<AttendanceDto>.Success(loaded!);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Break start failed for employee {EmployeePublicId}", request.EmployeePublicId);
            return Result<AttendanceDto>.Failure("Unable to start break.");
        }
    }

    public async Task<Result<AttendanceDto>> BreakEndAsync(
        BreakActionDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(request.EmployeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<AttendanceDto>.Failure("Employee not found.");
            }

            var attendanceDate = DateOnly.FromDateTime(request.EventTime);

            if (CompanyWorkPolicy.IsWeeklyOff(attendanceDate))
            {
                return Result<AttendanceDto>.Failure(
                    "Attendance is not required on Saturday and Sunday. These are weekly off days.");
            }

            var record = await LoadTodayRecordWithEventsAsync(employee.Id, attendanceDate, cancellationToken);

            if (record is null || record.CheckInTime is null)
            {
                return Result<AttendanceDto>.Failure("No active attendance record found for today.");
            }

            if (record.CheckOutTime is not null)
            {
                return Result<AttendanceDto>.Failure("Cannot end a break after check-out.");
            }

            var activeBreakStart = GetActiveBreakStartTime(record.Events);
            if (activeBreakStart is null)
            {
                return Result<AttendanceDto>.Failure("No active break to end.");
            }

            var breakMinutes = (int)Math.Max(0, (request.EventTime - activeBreakStart.Value).TotalMinutes);
            record.BreakMinutes += breakMinutes;
            record.UpdatedAt = DateTime.UtcNow;

            await attendanceEventRepository.AddAsync(new AttendanceEvent
            {
                AttendanceId = record.Id,
                EventType = AttendanceEventType.BreakEnd,
                EventTime = request.EventTime,
                Source = AttendanceSource.Mobile,
                DeviceInfo = request.DeviceInfo,
                CreatedAt = DateTime.UtcNow
            }, cancellationToken);

            attendanceRepository.Update(record);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var loaded = await LoadAttendanceDto(record.PublicId, cancellationToken);
            return Result<AttendanceDto>.Success(loaded!);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Break end failed for employee {EmployeePublicId}", request.EmployeePublicId);
            return Result<AttendanceDto>.Failure("Unable to end break.");
        }
    }

    public async Task<Result<IReadOnlyList<AttendanceDto>>> GetAttendanceHistoryAsync(
        Guid employeePublicId,
        DateOnly? from,
        DateOnly? to,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(employeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<IReadOnlyList<AttendanceDto>>.Failure("Employee not found.");
            }

            var dateTo = to ?? DateOnly.FromDateTime(DateTime.UtcNow);
            var dateFrom = from ?? dateTo.AddDays(-30);

            var records = await attendanceRepository.Query()
                .Include(a => a.Employee)
                .Include(a => a.Shift)
                .Where(a => a.EmployeeId == employee.Id
                    && a.AttendanceDate >= dateFrom
                    && a.AttendanceDate <= dateTo)
                .OrderByDescending(a => a.AttendanceDate)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<AttendanceDto>>.Success(
                records.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load attendance history for {EmployeePublicId}", employeePublicId);
            return Result<IReadOnlyList<AttendanceDto>>.Failure("Unable to retrieve attendance history.");
        }
    }

    public async Task<Result<AttendanceDto>> GetTodayAttendanceAsync(
        Guid employeePublicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await employeeRepository.GetByPublicIdAsync(employeePublicId, cancellationToken);
            if (employee is null)
            {
                return Result<AttendanceDto>.Failure("Employee not found.");
            }

            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            var record = await attendanceRepository.Query()
                .Include(a => a.Employee)
                .Include(a => a.Shift)
                .Include(a => a.Events)
                .FirstOrDefaultAsync(
                    a => a.EmployeeId == employee.Id && a.AttendanceDate == today,
                    cancellationToken);

            if (record is null)
            {
                return Result<AttendanceDto>.Failure(
                    $"No attendance record for {today:dd-MMM-yyyy}. Employee has not checked in yet.");
            }

            return Result<AttendanceDto>.Success(DtoMappers.ToDto(record));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load today's attendance for {EmployeePublicId}", employeePublicId);
            return Result<AttendanceDto>.Failure("Unable to retrieve today's attendance.");
        }
    }

    public async Task<Result<IReadOnlyList<AttendanceDto>>> GetOrganizationAttendanceHistoryAsync(
        DateOnly? from,
        DateOnly? to,
        Guid? employeePublicId = null,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var dateTo = to ?? DateOnly.FromDateTime(DateTime.UtcNow);
            var dateFrom = from ?? dateTo.AddDays(-30);

            var query = attendanceRepository.Query()
                .AsNoTracking()
                .Include(a => a.Employee)
                .Include(a => a.Shift)
                .Where(a => a.AttendanceDate >= dateFrom && a.AttendanceDate <= dateTo);

            if (employeePublicId.HasValue)
            {
                var employee = await employeeRepository.GetByPublicIdAsync(
                    employeePublicId.Value,
                    cancellationToken);

                if (employee is null)
                {
                    return Result<IReadOnlyList<AttendanceDto>>.Failure("Employee not found.");
                }

                query = query.Where(a => a.EmployeeId == employee.Id);
            }

            var records = await query
                .OrderByDescending(a => a.AttendanceDate)
                .ToListAsync(cancellationToken);

            return Result<IReadOnlyList<AttendanceDto>>.Success(
                records.Select(DtoMappers.ToDto).ToList());
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to load organization attendance history");
            return Result<IReadOnlyList<AttendanceDto>>.Failure("Unable to retrieve attendance history.");
        }
    }

    private async Task<Employee?> LoadEmployeeWithWorkDetailsAsync(
        Guid publicId,
        CancellationToken cancellationToken)
    {
        return await employeeRepository.Query()
            .Include(e => e.Department)
            .Include(e => e.WorkingShiftTemplate)
            .FirstOrDefaultAsync(e => e.PublicId == publicId, cancellationToken);
    }

    private async Task<AttendanceEntity?> LoadTodayRecordWithEventsAsync(
        long employeeId,
        DateOnly attendanceDate,
        CancellationToken cancellationToken)
    {
        return await attendanceRepository.Query()
            .Include(a => a.Events)
            .FirstOrDefaultAsync(
                a => a.EmployeeId == employeeId && a.AttendanceDate == attendanceDate,
                cancellationToken);
    }

    private async Task CloseActiveBreakIfNeededAsync(
        AttendanceEntity record,
        DateTime eventTime,
        string? deviceInfo,
        CancellationToken cancellationToken)
    {
        var activeBreakStart = GetActiveBreakStartTime(record.Events);
        if (activeBreakStart is null)
        {
            return;
        }

        var breakMinutes = (int)Math.Max(0, (eventTime - activeBreakStart.Value).TotalMinutes);
        record.BreakMinutes += breakMinutes;

        await attendanceEventRepository.AddAsync(new AttendanceEvent
        {
            AttendanceId = record.Id,
            EventType = AttendanceEventType.BreakEnd,
            EventTime = eventTime,
            Source = AttendanceSource.Mobile,
            DeviceInfo = deviceInfo,
            CreatedAt = DateTime.UtcNow
        }, cancellationToken);
    }

    private static bool HasActiveBreak(IEnumerable<AttendanceEvent> events)
    {
        return GetActiveBreakStartTime(events).HasValue;
    }

    private static DateTime? GetActiveBreakStartTime(IEnumerable<AttendanceEvent> events)
    {
        var breakEvents = events
            .Where(e => e.EventType is AttendanceEventType.BreakStart or AttendanceEventType.BreakEnd)
            .OrderBy(e => e.EventTime)
            .ToList();

        var starts = breakEvents.Count(e => e.EventType == AttendanceEventType.BreakStart);
        var ends = breakEvents.Count(e => e.EventType == AttendanceEventType.BreakEnd);

        if (starts <= ends)
        {
            return null;
        }

        return breakEvents.Last(e => e.EventType == AttendanceEventType.BreakStart).EventTime;
    }

    private async Task<AttendanceDto?> LoadAttendanceDto(Guid publicId, CancellationToken cancellationToken)
    {
        var record = await attendanceRepository.Query()
            .Include(a => a.Employee)
            .Include(a => a.Shift)
            .Include(a => a.Events)
            .FirstOrDefaultAsync(a => a.PublicId == publicId, cancellationToken);

        return record is null ? null : DtoMappers.ToDto(record);
    }
}
