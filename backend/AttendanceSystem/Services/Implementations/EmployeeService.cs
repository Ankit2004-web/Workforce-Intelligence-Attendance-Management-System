using AttendanceSystem.Configuration;
using AttendanceSystem.Data;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Employees;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class EmployeeService(
    IEmployeeRepository employeeRepository,
    IDepartmentRepository departmentRepository,
    IRepository<Location> locationRepository,
    IRepository<Shift> shiftRepository,
    IUserRepository userRepository,
    IRoleRepository roleRepository,
    IPasswordHasher passwordHasher,
    IUnitOfWork unitOfWork,
    ApplicationDbContext database,
    ICurrentUserService currentUser,
    ILogger<EmployeeService> logger) : IEmployeeService
{
    private const string DefaultPortalPassword = "Employee@123";
    private static readonly string[] ValidPortalRoles = ["employee", "manager", "hr", "admin"];
    private static IQueryable<Employee> ApplyStandardIncludes(IQueryable<Employee> query) =>
        query
            .Include(e => e.Department)
            .Include(e => e.Location)
            .Include(e => e.Manager)
            .Include(e => e.WorkingShiftTemplate)
            .Include(e => e.User)
                .ThenInclude(u => u!.UserRoles)
                    .ThenInclude(ur => ur.Role);

    public async Task<Result<PaginatedResult<EmployeeDto>>> GetEmployeesAsync(
        int pageNumber,
        int pageSize,
        string? search = null,
        CancellationToken cancellationToken = default)
    {
        try
        {
            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Clamp(pageSize, 1, 500);

            var query = ApplyStandardIncludes(employeeRepository.Query())
                .AsNoTracking()
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(e =>
                    e.FirstName.Contains(term)
                    || e.LastName.Contains(term)
                    || e.Email.Contains(term)
                    || e.EmployeeCode.Contains(term)
                    || (e.JobTitle != null && e.JobTitle.Contains(term))
                    || (e.Department != null && e.Department.DepartmentName.Contains(term))
                    || (e.Manager != null && (e.Manager.FirstName + " " + e.Manager.LastName).Contains(term)));
            }

            query = query.OrderByDescending(e => e.CreatedAt).ThenBy(e => e.EmployeeCode);

            var totalCount = await query.CountAsync(cancellationToken);
            var employees = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            var items = await MapEmployeesAsync(employees, cancellationToken, includeProfilePictures: false);
            return Result<PaginatedResult<EmployeeDto>>.Success(
                PaginatedResult<EmployeeDto>.Create(items, totalCount, pageNumber, pageSize));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve Newmark employee list");
            return Result<PaginatedResult<EmployeeDto>>.Failure(
                "Unable to retrieve employees. Please contact Newmark IT support.");
        }
    }

    public async Task<Result<EmployeeDto>> GetEmployeeByIdAsync(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await ApplyStandardIncludes(employeeRepository.Query())
                .FirstOrDefaultAsync(e => e.PublicId == publicId, cancellationToken);

            if (employee is null)
            {
                return Result<EmployeeDto>.Failure(
                    $"Employee not found. Verify the employee ID (e.g. NWM-BLR-1001 profile).");
            }

            return Result<EmployeeDto>.Success(await MapEmployeeAsync(employee, cancellationToken));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve employee {PublicId}", publicId);
            return Result<EmployeeDto>.Failure("Unable to retrieve employee details.");
        }
    }

    public async Task<Result<PaginatedResult<EmployeeDto>>> GetEmployeesByDepartmentAsync(
        Guid departmentPublicId,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var department = await departmentRepository.GetByPublicIdAsync(departmentPublicId, cancellationToken);
            if (department is null)
            {
                return Result<PaginatedResult<EmployeeDto>>.Failure(
                    "Department not found. Expected a Newmark department such as Technology or Human Resources.");
            }

            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var query = ApplyStandardIncludes(employeeRepository.Query())
                .AsNoTracking()
                .Where(e => e.DepartmentId == department.Id)
                .OrderBy(e => e.EmployeeCode);

            var totalCount = await query.CountAsync(cancellationToken);
            var employees = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            var items = await MapEmployeesAsync(employees, cancellationToken, includeProfilePictures: false);
            return Result<PaginatedResult<EmployeeDto>>.Success(
                PaginatedResult<EmployeeDto>.Create(items, totalCount, pageNumber, pageSize));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve employees for department {DepartmentPublicId}", departmentPublicId);
            return Result<PaginatedResult<EmployeeDto>>.Failure("Unable to retrieve department employees.");
        }
    }

    public async Task<Result<EmployeeDto>> CreateEmployeeAsync(
        CreateEmployeeDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var existing = await employeeRepository.GetByEmployeeCodeAsync(request.EmployeeCode, cancellationToken);
            if (existing is not null)
            {
                return Result<EmployeeDto>.Failure(
                    $"Employee code {request.EmployeeCode} is already assigned at Newmark.");
            }

            var department = await departmentRepository.GetByPublicIdAsync(request.DepartmentPublicId, cancellationToken);
            if (department is null)
            {
                return Result<EmployeeDto>.Failure("Invalid department for Newmark employee onboarding.");
            }

            long? locationId = null;
            if (request.LocationPublicId.HasValue)
            {
                var location = await locationRepository.Query()
                    .FirstOrDefaultAsync(l => l.PublicId == request.LocationPublicId.Value, cancellationToken);
                if (location is null)
                {
                    return Result<EmployeeDto>.Failure(
                        "Invalid location. Choose a Newmark office: Bengaluru, Hyderabad, Chennai, Mumbai, Pune, or Gurgaon.");
                }

                locationId = location.Id;
            }

            long? managerId = null;
            if (request.ManagerPublicId.HasValue)
            {
                var manager = await employeeRepository.GetByPublicIdAsync(request.ManagerPublicId.Value, cancellationToken);
                if (manager is null)
                {
                    return Result<EmployeeDto>.Failure("Reporting manager not found in Newmark employee records.");
                }

                managerId = manager.Id;
            }

            var shiftResult = await ResolveShiftTemplateIdAsync(request.WorkingShiftTemplatePublicId, cancellationToken);
            if (!shiftResult.IsSuccess)
            {
                return Result<EmployeeDto>.Failure(shiftResult.Error!);
            }

            var employee = new Employee
            {
                PublicId = Guid.NewGuid(),
                EmployeeCode = request.EmployeeCode.ToUpperInvariant(),
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                Email = request.Email.Trim().ToLowerInvariant(),
                Phone = request.Phone,
                Gender = NormalizeGender(request.Gender),
                DepartmentId = department.Id,
                LocationId = locationId,
                ManagerId = managerId,
                JoiningDate = request.JoiningDate,
                JobTitle = request.JobTitle,
                EmploymentStatus = EmploymentStatus.Active,
                EmploymentType = DtoMappers.ParseEmploymentType(request.EmploymentType),
                WorkingShiftTemplateId = shiftResult.Value,
                CreatedAt = DateTime.UtcNow,
                RowVersion = [1],
            };

            await employeeRepository.AddAsync(employee, cancellationToken);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var portalResult = await ProvisionPortalAccessAsync(
                employee,
                request.RoleCode,
                request.InitialPassword,
                cancellationToken);
            if (!portalResult.IsSuccess)
            {
                return Result<EmployeeDto>.Failure(portalResult.Error!);
            }

            try
            {
                await WorkforceContinuity.EnsureAsync(database, DateTime.UtcNow, cancellationToken);
            }
            catch (Exception continuityEx)
            {
                logger.LogError(continuityEx, "Leave and shift setup failed for {EmployeeCode}", employee.EmployeeCode);
            }

            await AnnounceNewUserAsync(employee, request.RoleCode, cancellationToken);

            var created = await employeeRepository.GetWithDetailsAsync(employee.Id, cancellationToken);
            logger.LogInformation(
                "Created Newmark employee {EmployeeCode} ({Email})",
                employee.EmployeeCode,
                employee.Email);

            return Result<EmployeeDto>.Success(await MapEmployeeAsync(created!, cancellationToken));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create employee {EmployeeCode}", request.EmployeeCode);
            return Result<EmployeeDto>.Failure("Unable to create employee record.");
        }
    }

    public async Task<Result<EmployeeDto>> UpdateEmployeeAsync(
        Guid publicId,
        UpdateEmployeeDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var employee = await ApplyStandardIncludes(employeeRepository.Query())
                .FirstOrDefaultAsync(e => e.PublicId == publicId, cancellationToken);

            if (employee is null)
            {
                return Result<EmployeeDto>.Failure("Employee not found.");
            }

            var department = await departmentRepository.GetByPublicIdAsync(request.DepartmentPublicId, cancellationToken);
            if (department is null)
            {
                return Result<EmployeeDto>.Failure("Invalid department.");
            }

            long? locationId = null;
            if (request.LocationPublicId.HasValue)
            {
                var location = await locationRepository.Query()
                    .FirstOrDefaultAsync(l => l.PublicId == request.LocationPublicId.Value, cancellationToken);
                locationId = location?.Id;
            }

            long? managerId = null;
            if (request.ManagerPublicId.HasValue)
            {
                var manager = await employeeRepository.GetByPublicIdAsync(request.ManagerPublicId.Value, cancellationToken);
                managerId = manager?.Id;
            }

            employee.FirstName = request.FirstName.Trim();
            employee.LastName = request.LastName.Trim();
            employee.Phone = request.Phone;
            employee.Gender = NormalizeGender(request.Gender);
            employee.DepartmentId = department.Id;
            employee.LocationId = locationId;
            employee.ManagerId = managerId;
            employee.JobTitle = request.JobTitle;
            employee.EmploymentStatus = DtoMappers.ParseEmploymentStatus(request.EmploymentStatus);
            employee.EmploymentType = DtoMappers.ParseEmploymentType(request.EmploymentType);

            var shiftResult = await ResolveShiftTemplateIdAsync(request.WorkingShiftTemplatePublicId, cancellationToken);
            if (!shiftResult.IsSuccess)
            {
                return Result<EmployeeDto>.Failure(shiftResult.Error!);
            }

            employee.WorkingShiftTemplateId = shiftResult.Value;
            employee.UpdatedAt = DateTime.UtcNow;

            employeeRepository.Update(employee);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            logger.LogInformation("Updated Newmark employee {EmployeeCode}", employee.EmployeeCode);
            return Result<EmployeeDto>.Success(await MapEmployeeAsync(employee, cancellationToken));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update employee {PublicId}", publicId);
            return Result<EmployeeDto>.Failure("Unable to update employee record.");
        }
    }

    public async Task<Result<ImportEmployeesResultDto>> ImportEmployeesAsync(
        ImportEmployeesRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.Rows is null || request.Rows.Count == 0)
        {
            return Result<ImportEmployeesResultDto>.Failure("Import file contains no employee rows.");
        }

        var result = new ImportEmployeesResultDto();
        var managerLinks = new List<(string EmployeeCode, string ManagerEmployeeCode)>();

        foreach (var (row, index) in request.Rows.Select((row, index) => (row, index + 1)))
        {
            try
            {
                if (string.IsNullOrWhiteSpace(row.FirstName)
                    || string.IsNullOrWhiteSpace(row.LastName)
                    || string.IsNullOrWhiteSpace(row.Email)
                    || string.IsNullOrWhiteSpace(row.EmployeeCode))
                {
                    result.Failed++;
                    result.Errors.Add($"Row {index}: first name, last name, email, and employee code are required.");
                    continue;
                }

                var roleCode = NormalizePortalRoleCode(row.RoleCode);
                if (roleCode is null)
                {
                    result.Failed++;
                    result.Errors.Add($"Row {index}: role must be employee, manager, hr, or admin.");
                    continue;
                }

                var department = await departmentRepository.GetByCodeAsync(
                    row.DepartmentCode.Trim().ToUpperInvariant(),
                    cancellationToken);
                if (department is null)
                {
                    result.Failed++;
                    result.Errors.Add($"Row {index}: department code '{row.DepartmentCode}' was not found.");
                    continue;
                }

                var employeeCode = row.EmployeeCode.Trim().ToUpperInvariant();
                var existing = await employeeRepository.GetByEmployeeCodeAsync(employeeCode, cancellationToken);
                var isUpdate = existing is not null;

                if (existing is null)
                {
                    existing = new Employee
                    {
                        PublicId = Guid.NewGuid(),
                        EmployeeCode = employeeCode,
                        FirstName = row.FirstName.Trim(),
                        LastName = row.LastName.Trim(),
                        Email = row.Email.Trim().ToLowerInvariant(),
                        Phone = string.IsNullOrWhiteSpace(row.Phone) ? null : row.Phone.Trim(),
                        DepartmentId = department.Id,
                        JoiningDate = DateOnly.FromDateTime(DateTime.UtcNow),
                        JobTitle = string.IsNullOrWhiteSpace(row.JobTitle) ? null : row.JobTitle.Trim(),
                        EmploymentStatus = EmploymentStatus.Active,
                        EmploymentType = EmploymentType.FullTime,
                        CreatedAt = DateTime.UtcNow,
                    };

                    await employeeRepository.AddAsync(existing, cancellationToken);
                    result.Created++;
                }
                else
                {
                    existing.FirstName = row.FirstName.Trim();
                    existing.LastName = row.LastName.Trim();
                    existing.Email = row.Email.Trim().ToLowerInvariant();
                    existing.Phone = string.IsNullOrWhiteSpace(row.Phone) ? null : row.Phone.Trim();
                    existing.DepartmentId = department.Id;
                    existing.JobTitle = string.IsNullOrWhiteSpace(row.JobTitle) ? null : row.JobTitle.Trim();
                    existing.UpdatedAt = DateTime.UtcNow;
                    employeeRepository.Update(existing);
                    result.Updated++;
                }

                await unitOfWork.SaveChangesAsync(cancellationToken);

                var portalResult = await ProvisionPortalAccessAsync(
                    existing,
                    roleCode,
                    row.InitialPassword,
                    cancellationToken);
                if (!portalResult.IsSuccess)
                {
                    result.Failed++;
                    result.Errors.Add($"Row {index}: {portalResult.Error}");
                    continue;
                }

                if (!string.IsNullOrWhiteSpace(row.ManagerEmployeeCode))
                {
                    managerLinks.Add((employeeCode, row.ManagerEmployeeCode.Trim().ToUpperInvariant()));
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Failed to import employee row {RowNumber}", index);
                result.Failed++;
                result.Errors.Add($"Row {index}: unable to import employee.");
            }
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        foreach (var (employeeCode, managerEmployeeCode) in managerLinks)
        {
            var employee = await employeeRepository.GetByEmployeeCodeAsync(employeeCode, cancellationToken);
            var manager = await employeeRepository.GetByEmployeeCodeAsync(managerEmployeeCode, cancellationToken);
            if (employee is null || manager is null)
            {
                result.Errors.Add(
                    $"Manager link skipped: {employeeCode} → {managerEmployeeCode} (employee or manager not found).");
                continue;
            }

            employee.ManagerId = manager.Id;
            employee.UpdatedAt = DateTime.UtcNow;
            employeeRepository.Update(employee);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        logger.LogInformation(
            "Employee import finished. Created={Created}, Updated={Updated}, Failed={Failed}",
            result.Created,
            result.Updated,
            result.Failed);

        return Result<ImportEmployeesResultDto>.Success(result);
    }

    private async Task AnnounceNewUserAsync(
        Employee employee,
        string? roleCode,
        CancellationToken cancellationToken)
    {
        try
        {
            if (!employee.UserId.HasValue)
            {
                return;
            }

            var user = await userRepository.Query()
                .FirstOrDefaultAsync(item => item.Id == employee.UserId.Value, cancellationToken);
            if (user is null)
            {
                return;
            }

            var roleName = string.IsNullOrWhiteSpace(roleCode) ? "Employee" : roleCode.Trim();
            await WorkforceAnnouncements.NotifyUserAddedAsync(
                database,
                user,
                roleName,
                currentUser.UserId,
                cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to announce new employee {Email}", employee.Email);
        }
    }

    private async Task<Result<bool>> ProvisionPortalAccessAsync(
        Employee employee,
        string? roleCodeInput,
        string? initialPassword,
        CancellationToken cancellationToken)
    {
        var roleCode = NormalizePortalRoleCode(roleCodeInput) ?? "employee";
        var role = await roleRepository.Query()
            .FirstOrDefaultAsync(r => r.RoleCode == roleCode, cancellationToken);
        if (role is null)
        {
            return Result<bool>.Failure($"Role '{roleCode}' was not found.");
        }

        var email = employee.Email.Trim().ToLowerInvariant();
        var user = employee.UserId.HasValue
            ? await userRepository.Query()
                .Include(u => u.UserRoles)
                .FirstOrDefaultAsync(u => u.Id == employee.UserId.Value, cancellationToken)
            : await userRepository.Query()
                .Include(u => u.UserRoles)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == email, cancellationToken);

        if (user is null)
        {
            var username = await GenerateUniqueUsernameAsync(email, cancellationToken);
            var password = string.IsNullOrWhiteSpace(initialPassword)
                ? DefaultPortalPassword
                : initialPassword.Trim();

            user = new User
            {
                PublicId = Guid.NewGuid(),
                Username = username,
                Email = email,
                PasswordHash = passwordHasher.HashPassword(password),
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                Phone = employee.Phone,
                Status = UserStatus.Active,
                CreatedAt = DateTime.UtcNow,
            };

            user.UserRoles.Add(new UserRole
            {
                RoleId = role.Id,
                EffectiveFrom = DateOnly.FromDateTime(DateTime.UtcNow),
                IsActive = true,
                AssignedAt = DateTime.UtcNow,
            });

            await userRepository.AddAsync(user, cancellationToken);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            employee.UserId = user.Id;
            employeeRepository.Update(employee);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Result<bool>.Success(true);
        }

        if (!employee.UserId.HasValue)
        {
            employee.UserId = user.Id;
            employeeRepository.Update(employee);
        }

        user.FirstName = employee.FirstName;
        user.LastName = employee.LastName;
        user.Phone = employee.Phone;
        user.Email = email;

        var activeRoleIds = user.UserRoles
            .Where(ur => ur.IsActive)
            .Select(ur => ur.RoleId)
            .ToHashSet();

        if (!activeRoleIds.Contains(role.Id))
        {
            foreach (var userRole in user.UserRoles.Where(ur => ur.IsActive))
            {
                userRole.IsActive = false;
                userRole.EffectiveTo = DateOnly.FromDateTime(DateTime.UtcNow);
            }

            user.UserRoles.Add(new UserRole
            {
                UserId = user.Id,
                RoleId = role.Id,
                EffectiveFrom = DateOnly.FromDateTime(DateTime.UtcNow),
                IsActive = true,
                AssignedAt = DateTime.UtcNow,
            });
        }

        userRepository.Update(user);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<bool>.Success(true);
    }

    private async Task<string> GenerateUniqueUsernameAsync(string email, CancellationToken cancellationToken)
    {
        var localPart = email.Split('@')[0].Trim().ToLowerInvariant();
        var baseUsername = new string(localPart
            .Select(ch => char.IsLetterOrDigit(ch) ? ch : '.')
            .ToArray())
            .Trim('.');

        if (string.IsNullOrWhiteSpace(baseUsername))
        {
            baseUsername = "user";
        }

        var candidate = baseUsername;
        var suffix = 1;
        while (await userRepository.Query().AnyAsync(u => u.Username == candidate, cancellationToken))
        {
            candidate = $"{baseUsername}{suffix}";
            suffix++;
        }

        return candidate;
    }

    private static string? NormalizePortalRoleCode(string? roleCode)
    {
        if (string.IsNullOrWhiteSpace(roleCode))
        {
            return "employee";
        }

        var normalized = roleCode.Trim().ToLowerInvariant();
        return ValidPortalRoles.Contains(normalized) ? normalized : null;
    }

    private async Task<Result<long?>> ResolveShiftTemplateIdAsync(
        Guid? shiftPublicId,
        CancellationToken cancellationToken)
    {
        if (!shiftPublicId.HasValue)
        {
            return Result<long?>.Success(null);
        }

        var shift = await shiftRepository.Query()
            .FirstOrDefaultAsync(s => s.PublicId == shiftPublicId.Value, cancellationToken);

        if (shift is null)
        {
            return Result<long?>.Failure("Invalid working shift template.");
        }

        return Result<long?>.Success(shift.Id);
    }

    private async Task<EmployeeDto> MapEmployeeAsync(
        Employee employee,
        CancellationToken cancellationToken)
    {
        var items = await MapEmployeesAsync([employee], cancellationToken);
        return items[0];
    }

    private async Task<IReadOnlyList<EmployeeDto>> MapEmployeesAsync(
        IReadOnlyList<Employee> employees,
        CancellationToken cancellationToken,
        bool includeProfilePictures = true)
    {
        if (employees.Count == 0)
        {
            return [];
        }

        var dtos = employees.Select(DtoMappers.ToDto).ToList();
        var linkedUsers = await LoadLinkedUserInfoByEmailAsync(employees, dtos, cancellationToken);

        for (var i = 0; i < employees.Count; i++)
        {
            var linkedAccount = employees[i].User;
            if (linkedAccount is not null)
            {
                if (includeProfilePictures && string.IsNullOrWhiteSpace(dtos[i].ProfilePictureUrl))
                {
                    dtos[i].ProfilePictureUrl = linkedAccount.ProfilePictureUrl;
                }

                dtos[i].PortalRoleCode ??= DtoMappers.ResolvePrimaryPortalRoleCode(linkedAccount);
                dtos[i].Username ??= linkedAccount.Username;
                continue;
            }

            var email = employees[i].Email.Trim().ToLowerInvariant();
            if (!linkedUsers.TryGetValue(email, out var linkedUser))
            {
                continue;
            }

            if (includeProfilePictures && string.IsNullOrWhiteSpace(dtos[i].ProfilePictureUrl))
            {
                dtos[i].ProfilePictureUrl = linkedUser.ProfilePictureUrl;
            }

            dtos[i].PortalRoleCode ??= linkedUser.PortalRoleCode;
            dtos[i].Username ??= linkedUser.Username;
        }

        if (!includeProfilePictures)
        {
            foreach (var dto in dtos)
            {
                dto.ProfilePictureUrl = null;
            }
        }

        return dtos;
    }

    private sealed record LinkedUserInfo(string? ProfilePictureUrl, string? PortalRoleCode, string? Username);

    private async Task<Dictionary<string, LinkedUserInfo>> LoadLinkedUserInfoByEmailAsync(
        IReadOnlyList<Employee> employees,
        IReadOnlyList<EmployeeDto> dtos,
        CancellationToken cancellationToken)
    {
        var emails = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        for (var i = 0; i < employees.Count; i++)
        {
            if (!string.IsNullOrWhiteSpace(dtos[i].ProfilePictureUrl)
                && !string.IsNullOrWhiteSpace(dtos[i].PortalRoleCode)
                && !string.IsNullOrWhiteSpace(dtos[i].Username))
            {
                continue;
            }

            var fromNavigation = employees[i].User;
            if (fromNavigation is not null)
            {
                emails.Add(employees[i].Email.Trim().ToLowerInvariant());
                continue;
            }

            emails.Add(employees[i].Email.Trim().ToLowerInvariant());
        }

        if (emails.Count == 0)
        {
            return new Dictionary<string, LinkedUserInfo>(StringComparer.OrdinalIgnoreCase);
        }

        var normalizedEmails = emails.ToList();
        var users = await userRepository.Query()
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .Where(u => normalizedEmails.Contains(u.Email.ToLower()))
            .ToListAsync(cancellationToken);

        return users
            .GroupBy(u => u.Email.Trim().ToLowerInvariant())
            .ToDictionary(
                group => group.Key,
                group =>
                {
                    var user = group.First();
                    return new LinkedUserInfo(
                        user.ProfilePictureUrl,
                        DtoMappers.ResolvePrimaryPortalRoleCode(user),
                        user.Username);
                },
                StringComparer.OrdinalIgnoreCase);
    }

    private static string? NormalizeGender(string? gender)
    {
        if (string.IsNullOrWhiteSpace(gender))
        {
            return null;
        }

        return gender.Trim() switch
        {
            var value when value.Equals("Female", StringComparison.OrdinalIgnoreCase) => "Female",
            var value when value.Equals("Male", StringComparison.OrdinalIgnoreCase) => "Male",
            _ => gender.Trim(),
        };
    }
}
