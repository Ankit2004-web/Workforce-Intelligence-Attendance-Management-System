using AttendanceSystem.Configuration;
using AttendanceSystem.Data;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Helpers.Mappings;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Users;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AttendanceSystem.Services.Implementations;

public class UserService(
    IUserRepository userRepository,
    IRoleRepository roleRepository,
    IEmployeeRepository employeeRepository,
    IDepartmentRepository departmentRepository,
    IPasswordHasher passwordHasher,
    IUnitOfWork unitOfWork,
    ApplicationDbContext database,
    ICurrentUserService currentUser,
    ILogger<UserService> logger) : IUserService
{
    public async Task<Result<PaginatedResult<UserDto>>> GetUsersAsync(
        int pageNumber,
        int pageSize,
        string? search = null,
        CancellationToken cancellationToken = default)
    {
        try
        {
            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Clamp(pageSize, 1, 500);

            var query = userRepository.Query()
                .AsNoTracking()
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(u =>
                    u.Username.Contains(term)
                    || u.Email.Contains(term)
                    || u.FirstName.Contains(term)
                    || u.LastName.Contains(term));
            }

            query = query.OrderByDescending(u => u.CreatedAt).ThenBy(u => u.Email);

            var totalCount = await query.CountAsync(cancellationToken);
            var users = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            var items = users.Select(DtoMappers.ToDto).ToList();
            return Result<PaginatedResult<UserDto>>.Success(
                PaginatedResult<UserDto>.Create(items, totalCount, pageNumber, pageSize));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve Newmark users");
            return Result<PaginatedResult<UserDto>>.Failure("Unable to retrieve users.");
        }
    }

    public async Task<Result<UserDto>> GetUserByIdAsync(
        Guid publicId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.Query()
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.PublicId == publicId, cancellationToken);

            if (user is null)
            {
                return Result<UserDto>.Failure(
                    "User not found. Example: arun.mehta@nmrk.com (Technology – Bengaluru).");
            }

            return Result<UserDto>.Success(DtoMappers.ToDto(user));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to retrieve user {PublicId}", publicId);
            return Result<UserDto>.Failure("Unable to retrieve user details.");
        }
    }

    public async Task<Result<UserDto>> UpdateStatusAsync(
        Guid publicId,
        string status,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(status))
        {
            return Result<UserDto>.Failure("Status is required. Use Active, Inactive, or Locked.");
        }

        try
        {
            var user = await userRepository.Query()
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.PublicId == publicId, cancellationToken);

            if (user is null)
            {
                return Result<UserDto>.Failure("User not found.");
            }

            UserStatus nextStatus;
            try
            {
                nextStatus = EnumMappings.ToUserStatus(status.Trim());
            }
            catch (ArgumentOutOfRangeException)
            {
                return Result<UserDto>.Failure("Invalid status. Use Active, Inactive, or Locked.");
            }

            user.Status = nextStatus;
            if (nextStatus != UserStatus.Locked)
            {
                user.LockedUntil = null;
                user.FailedLoginAttempts = 0;
            }

            userRepository.Update(user);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Result<UserDto>.Success(DtoMappers.ToDto(user));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update user status for {PublicId}", publicId);
            return Result<UserDto>.Failure("Unable to update user status.");
        }
    }

    public async Task<Result<UserDto>> CreateUserAsync(
        CreateUserDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Username)
            || string.IsNullOrWhiteSpace(request.Email)
            || string.IsNullOrWhiteSpace(request.Password)
            || string.IsNullOrWhiteSpace(request.FirstName)
            || string.IsNullOrWhiteSpace(request.LastName)
            || string.IsNullOrWhiteSpace(request.RoleCode))
        {
            return Result<UserDto>.Failure("Username, email, password, name, and role are required.");
        }

        try
        {
            var username = request.Username.Trim();
            var email = request.Email.Trim();

            var exists = await userRepository.Query()
                .AnyAsync(u => u.Username == username || u.Email == email, cancellationToken);
            if (exists)
            {
                return Result<UserDto>.Failure("A user with this username or email already exists.");
            }

            var roleKey = request.RoleCode.Trim();
            var rolePublicId = Guid.TryParse(roleKey, out var parsedRoleId) ? parsedRoleId : Guid.Empty;
            var role = await roleRepository.Query()
                .FirstOrDefaultAsync(
                    r => r.RoleCode == roleKey
                        || r.RoleName == roleKey
                        || (rolePublicId != Guid.Empty && r.PublicId == rolePublicId),
                    cancellationToken);
            if (role is null)
            {
                return Result<UserDto>.Failure($"Role '{request.RoleCode}' was not found.");
            }

            var user = new User
            {
                PublicId = Guid.NewGuid(),
                Username = username,
                Email = email,
                PasswordHash = passwordHasher.HashPassword(request.Password),
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
                Status = UserStatus.Active,
                CreatedAt = DateTime.UtcNow,
                RowVersion = [1],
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
            await EnsureEmployeeRecordAsync(user, role, cancellationToken);
            await AnnounceNewUserAsync(user, role.RoleName, cancellationToken);

            var created = await userRepository.Query()
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstAsync(u => u.Id == user.Id, cancellationToken);

            logger.LogInformation("Created user {Email} with role {Role}", created.Email, role.RoleCode);
            return Result<UserDto>.Success(DtoMappers.ToDto(created));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create user {Email}", request.Email);
            return Result<UserDto>.Failure("Unable to create user.");
        }
    }

    public async Task<Result<UserDto>> UpdateUserAsync(
        Guid publicId,
        UpdateUserDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.Query()
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.PublicId == publicId, cancellationToken);

            if (user is null)
            {
                return Result<UserDto>.Failure("User not found.");
            }

            if (!string.IsNullOrWhiteSpace(request.FirstName))
            {
                user.FirstName = request.FirstName.Trim();
            }

            if (!string.IsNullOrWhiteSpace(request.LastName))
            {
                user.LastName = request.LastName.Trim();
            }

            if (request.Phone is not null)
            {
                user.Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
            }

            if (!string.IsNullOrWhiteSpace(request.RoleCode))
            {
                var role = await roleRepository.Query()
                    .FirstOrDefaultAsync(
                        r => r.RoleCode == request.RoleCode.Trim()
                            || r.RoleName == request.RoleCode.Trim(),
                        cancellationToken);
                if (role is null)
                {
                    return Result<UserDto>.Failure($"Role '{request.RoleCode}' was not found.");
                }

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

            var updated = await userRepository.Query()
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstAsync(u => u.Id == user.Id, cancellationToken);

            return Result<UserDto>.Success(DtoMappers.ToDto(updated));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update user {PublicId}", publicId);
            return Result<UserDto>.Failure("Unable to update user.");
        }
    }

    private async Task AnnounceNewUserAsync(User user, string roleName, CancellationToken cancellationToken)
    {
        try
        {
            await WorkforceAnnouncements.NotifyUserAddedAsync(
                database,
                user,
                roleName,
                currentUser.UserId,
                cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to announce new user {Email}", user.Email);
        }
    }

    private async Task EnsureEmployeeRecordAsync(User user, Role role, CancellationToken cancellationToken)
    {
        try
        {
            await LinkEmployeeRecordAsync(user, role, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "User {Email} was created, but the employee row could not be saved.", user.Email);
        }
    }

    private async Task LinkEmployeeRecordAsync(User user, Role role, CancellationToken cancellationToken)
    {
        var email = user.Email.Trim();
        var existing = await employeeRepository.Query()
            .FirstOrDefaultAsync(
                employee => employee.UserId == user.Id
                    || employee.Email.ToLower() == email.ToLower(),
                cancellationToken);

        if (existing is not null)
        {
            if (!existing.UserId.HasValue)
            {
                existing.UserId = user.Id;
                employeeRepository.Update(existing);
                await unitOfWork.SaveChangesAsync(cancellationToken);
            }

            return;
        }

        var department = await departmentRepository.Query()
            .OrderBy(item => item.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (department is null)
        {
            logger.LogWarning("Created user {Email} without an employee row because no department exists.", user.Email);
            return;
        }

        var employee = new Employee
        {
            PublicId = Guid.NewGuid(),
            UserId = user.Id,
            EmployeeCode = await NextEmployeeCodeAsync(cancellationToken),
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = email,
            Phone = user.Phone,
            DepartmentId = department.Id,
            JoiningDate = DateOnly.FromDateTime(DateTime.UtcNow),
            EmploymentStatus = EmploymentStatus.Active,
            EmploymentType = EmploymentType.FullTime,
            JobTitle = role.RoleName,
            CreatedAt = DateTime.UtcNow,
            RowVersion = [1],
        };

        await employeeRepository.AddAsync(employee, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        await WorkforceContinuity.EnsureAsync(database, DateTime.UtcNow, cancellationToken);
    }

    private async Task<string> NextEmployeeCodeAsync(CancellationToken cancellationToken)
    {
        for (var attempt = 0; attempt < 5; attempt++)
        {
            var code = "E" + Guid.NewGuid().ToString("N")[..7].ToUpperInvariant();
            var exists = await employeeRepository.Query()
                .AnyAsync(employee => employee.EmployeeCode == code, cancellationToken);
            if (!exists)
            {
                return code;
            }
        }

        return "E" + Guid.NewGuid().ToString("N")[..12].ToUpperInvariant();
    }
}
