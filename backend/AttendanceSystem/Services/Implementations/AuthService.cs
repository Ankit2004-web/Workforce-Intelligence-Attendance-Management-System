using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Helpers;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Helpers.Notifications;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AttendanceSystem.Services.Implementations;

public class AuthService(
    IUserRepository userRepository,
    IRoleRepository roleRepository,
    IEmployeeRepository employeeRepository,
    IDepartmentRepository departmentRepository,
    IPasswordHasher passwordHasher,
    ITokenService tokenService,
    ICurrentUserService currentUserService,
    IMemoryCache memoryCache,
    IEmailNotificationSender emailSender,
    IOptions<NotificationSettings> notificationOptions,
    IUnitOfWork unitOfWork,
    ILogger<AuthService> logger) : IAuthService
{
    private const string ResetTokenPrefix = "auth:reset:";

    public async Task<Result<LoginResponseDto>> LoginAsync(
        LoginRequestDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            logger.LogDebug("Login requested for portal role {Role}", request.RequiredRoleCode ?? "any");

            var identifier = ResolveLoginIdentifier(request);
            if (string.IsNullOrWhiteSpace(identifier))
            {
                return Result<LoginResponseDto>.Failure(AuthMessages.InvalidCredentials);
            }

            var userWithRoles = await userRepository.GetForLoginAsync(identifier, cancellationToken);
            if (userWithRoles is null || !passwordHasher.VerifyPassword(request.Password, userWithRoles.PasswordHash))
            {
                if (userWithRoles is not null)
                {
                    await RecordFailedLoginAsync(userWithRoles, cancellationToken);
                }

                return Result<LoginResponseDto>.Failure(AuthMessages.InvalidCredentials);
            }

            var statusResult = ValidateAccountStatus(userWithRoles);
            if (!statusResult.IsSuccess)
            {
                return Result<LoginResponseDto>.Failure(statusResult.Error!);
            }

            if (!ValidatePortalRole(userWithRoles, request.RequiredRoleCode).IsSuccess)
            {
                return Result<LoginResponseDto>.Failure(AuthMessages.PortalAccessDenied);
            }

            userWithRoles.FailedLoginAttempts = 0;
            userWithRoles.LockedUntil = null;
            userWithRoles.LastLoginAt = DateTime.UtcNow;
            userRepository.Update(userWithRoles);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var tokenContext = AuthUserMapper.ToTokenContext(userWithRoles);
            var tokens = tokenService.GenerateTokens(tokenContext);
            var response = AuthUserMapper.ToLoginResponse(userWithRoles, tokens);

            logger.LogInformation(
                "User {Email} ({EmployeeCode}) authenticated successfully",
                userWithRoles.Email,
                userWithRoles.Employee?.EmployeeCode ?? "N/A");

            return Result<LoginResponseDto>.Success(response);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Login failed for {Email}", request.Email);
            return Result<LoginResponseDto>.Failure(
                "Unable to sign in at this time. Please contact Newmark IT support.");
        }
    }

    public async Task<Result<LoginResponseDto>> LoginWithExternalEmailAsync(
        GoogleIdentity identity,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var email = identity.Email?.Trim();
            if (string.IsNullOrWhiteSpace(email))
            {
                return Result<LoginResponseDto>.Failure("Google did not provide an email address.");
            }

            var userWithRoles = await userRepository.GetForLoginAsync(email, cancellationToken);
            if (userWithRoles is null)
            {
                var created = await ProvisionGoogleUserAsync(identity, email, cancellationToken);
                if (!created.IsSuccess)
                {
                    return Result<LoginResponseDto>.Failure(created.Error!);
                }

                userWithRoles = await userRepository.GetForLoginAsync(email, cancellationToken);
                if (userWithRoles is null)
                {
                    return Result<LoginResponseDto>.Failure("Unable to open your account after Google sign-in.");
                }
            }

            var statusResult = ValidateAccountStatus(userWithRoles);
            if (!statusResult.IsSuccess)
            {
                return Result<LoginResponseDto>.Failure(statusResult.Error!);
            }

            userWithRoles.FailedLoginAttempts = 0;
            userWithRoles.LockedUntil = null;
            userWithRoles.LastLoginAt = DateTime.UtcNow;
            userRepository.Update(userWithRoles);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var tokens = tokenService.GenerateTokens(AuthUserMapper.ToTokenContext(userWithRoles));
            var response = AuthUserMapper.ToLoginResponse(userWithRoles, tokens);
            logger.LogInformation("User {Email} signed in with Google", userWithRoles.Email);
            return Result<LoginResponseDto>.Success(response);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Google sign-in failed for {Email}", identity.Email);
            return Result<LoginResponseDto>.Failure(
                "Unable to sign in with Google at this time. Please try again.");
        }
    }

    public async Task<Result<LoginResponseDto>> RefreshTokenAsync(
        RefreshTokenDto request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var userPublicId = tokenService.GetUserPublicIdFromRefreshToken(request.RefreshToken);
            if (userPublicId is null)
            {
                return Result<LoginResponseDto>.Failure(AuthMessages.InvalidRefreshToken);
            }

            var user = await userRepository.GetByPublicIdAsync(userPublicId.Value, cancellationToken);
            if (user is null)
            {
                return Result<LoginResponseDto>.Failure(AuthMessages.InvalidRefreshToken);
            }

            var statusResult = ValidateAccountStatus(user);
            if (!statusResult.IsSuccess)
            {
                return Result<LoginResponseDto>.Failure(statusResult.Error!);
            }

            var userWithRoles = await userRepository.GetWithRolesAsync(user.Id, cancellationToken);
            if (userWithRoles is null)
            {
                return Result<LoginResponseDto>.Failure(AuthMessages.InvalidRefreshToken);
            }

            await EnsureRolePermissionsLoadedAsync(userWithRoles, cancellationToken);

            var tokenContext = AuthUserMapper.ToTokenContext(userWithRoles);
            var tokens = tokenService.GenerateTokens(tokenContext);
            var response = AuthUserMapper.ToLoginResponse(userWithRoles, tokens);

            logger.LogDebug("Refresh token issued for user {Email}", userWithRoles.Email);
            return Result<LoginResponseDto>.Success(response);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Refresh token exchange failed");
            return Result<LoginResponseDto>.Failure(AuthMessages.InvalidRefreshToken);
        }
    }

    public async Task<Result<CurrentUserDto>> GetCurrentUserAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            if (!currentUserService.IsAuthenticated || currentUserService.UserId is null)
            {
                return Result<CurrentUserDto>.Failure(AuthMessages.NotAuthenticated);
            }

            var user = await userRepository.GetByPublicIdAsync(
                currentUserService.UserId.Value,
                cancellationToken);

            if (user is null)
            {
                return Result<CurrentUserDto>.Failure(AuthMessages.UserNotFound);
            }

            var userWithRoles = await userRepository.GetWithRolesAsync(user.Id, cancellationToken);
            if (userWithRoles is null)
            {
                return Result<CurrentUserDto>.Failure(AuthMessages.UserNotFound);
            }

            var currentUser = AuthUserMapper.ToCurrentUser(
                userWithRoles,
                currentUserService.Permissions);

            return Result<CurrentUserDto>.Success(currentUser);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to resolve current user");
            return Result<CurrentUserDto>.Failure(
                "Unable to load your profile. Please contact Newmark IT support.");
        }
    }

    public async Task<Result> ForgotPasswordAsync(
        string email,
        CancellationToken cancellationToken = default)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                return Result.Failure("Email is required.");
            }

            var user = await userRepository.GetByEmailAsync(email.Trim(), cancellationToken);
            if (user is null)
            {
                return Result.Success();
            }

            var token = Guid.NewGuid().ToString("N");
            memoryCache.Set(
                BuildResetTokenKey(token),
                user.PublicId,
                TimeSpan.FromMinutes(30));

            var appBaseUrl = notificationOptions.Value.AppBaseUrl.TrimEnd('/');
            var resetUrl = $"{appBaseUrl}/reset-password?token={token}";
            var subject = "Reset your WFIMS password";
            var htmlBody = $"""
                <p>Hello,</p>
                <p>We received a request to reset the password for your WFIMS account.</p>
                <p><a href="{resetUrl}">Reset your password</a></p>
                <p>This link expires in 30 minutes. If you did not request a reset, you can ignore this email.</p>
                """;

            var emailResult = await emailSender.SendAsync(
                user.Email,
                subject,
                htmlBody,
                cancellationToken);

            if (!emailResult.Success)
            {
                logger.LogWarning(
                    "Password reset email failed for {Email}: {Message}. Reset URL: {ResetUrl}",
                    user.Email,
                    emailResult.Detail,
                    resetUrl);
            }
            else
            {
                logger.LogInformation(
                    "Password reset email dispatched for {Email}: {Message}",
                    user.Email,
                    emailResult.Detail);
            }

            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to process forgot password for {Email}", email);
            return Result.Failure("Unable to process forgot password request.");
        }
    }

    public async Task<Result> ResetPasswordAsync(
        string token,
        string newPassword,
        CancellationToken cancellationToken = default)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(token) || string.IsNullOrWhiteSpace(newPassword))
            {
                return Result.Failure("Token and new password are required.");
            }

            if (!memoryCache.TryGetValue(BuildResetTokenKey(token.Trim()), out Guid userPublicId))
            {
                return Result.Failure("Reset token is invalid or expired.");
            }

            var user = await userRepository.GetByPublicIdAsync(userPublicId, cancellationToken);
            if (user is null)
            {
                return Result.Failure("User not found.");
            }

            user.PasswordHash = passwordHasher.HashPassword(newPassword.Trim());
            user.FailedLoginAttempts = 0;
            user.LockedUntil = null;
            user.Status = UserStatus.Active;
            userRepository.Update(user);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            memoryCache.Remove(BuildResetTokenKey(token.Trim()));
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to reset password");
            return Result.Failure("Unable to reset password.");
        }
    }

    public async Task<Result> ChangePasswordAsync(
        Guid userPublicId,
        string currentPassword,
        string newPassword,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await userRepository.GetByPublicIdAsync(userPublicId, cancellationToken);
            if (user is null)
            {
                return Result.Failure("User not found.");
            }

            if (!passwordHasher.VerifyPassword(currentPassword, user.PasswordHash))
            {
                return Result.Failure("Current password is incorrect.");
            }

            user.PasswordHash = passwordHasher.HashPassword(newPassword.Trim());
            userRepository.Update(user);
            await unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Success();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to change password for {UserPublicId}", userPublicId);
            return Result.Failure("Unable to change password.");
        }
    }

    public async Task<Result<CurrentUserDto>> UpdateProfilePictureAsync(
        string? profilePictureUrl,
        CancellationToken cancellationToken = default)
    {
        try
        {
            if (!currentUserService.IsAuthenticated || currentUserService.UserId is null)
            {
                return Result<CurrentUserDto>.Failure(AuthMessages.NotAuthenticated);
            }

            if (!string.IsNullOrWhiteSpace(profilePictureUrl))
            {
                if (profilePictureUrl.Length > 3_000_000)
                {
                    return Result<CurrentUserDto>.Failure("Profile picture is too large.");
                }

                if (!profilePictureUrl.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
                {
                    return Result<CurrentUserDto>.Failure("Invalid profile picture format.");
                }
            }

            var user = await userRepository.GetByPublicIdAsync(
                currentUserService.UserId.Value,
                cancellationToken);

            if (user is null)
            {
                return Result<CurrentUserDto>.Failure(AuthMessages.UserNotFound);
            }

            user.ProfilePictureUrl = string.IsNullOrWhiteSpace(profilePictureUrl)
                ? null
                : profilePictureUrl.Trim();
            userRepository.Update(user);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            var userWithRoles = await userRepository.GetWithRolesAsync(user.Id, cancellationToken);
            if (userWithRoles is null)
            {
                return Result<CurrentUserDto>.Failure(AuthMessages.UserNotFound);
            }

            return Result<CurrentUserDto>.Success(
                AuthUserMapper.ToCurrentUser(userWithRoles, currentUserService.Permissions));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to update profile picture");
            return Result<CurrentUserDto>.Failure("Unable to update profile picture.");
        }
    }

    private async Task<Result> ProvisionGoogleUserAsync(
        GoogleIdentity identity,
        string email,
        CancellationToken cancellationToken)
    {
        var role = await roleRepository.GetByCodeAsync("employee", cancellationToken);
        if (role is null)
        {
            return Result.Failure("The employee role is not available, so a new Google account cannot be created.");
        }

        var department = await departmentRepository.Query()
            .Where(d => !d.IsDeleted)
            .OrderBy(d => d.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (department is null)
        {
            return Result.Failure("No department is available, so a new Google account cannot be created.");
        }

        var username = await BuildUniqueUsernameAsync(email, cancellationToken);
        var user = new User
        {
            PublicId = Guid.NewGuid(),
            Username = username,
            Email = email,
            PasswordHash = passwordHasher.HashPassword(Guid.NewGuid().ToString("N") + "!Aa1"),
            FirstName = identity.FirstName,
            LastName = identity.LastName,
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

        var existingEmployee = await employeeRepository.Query()
            .FirstOrDefaultAsync(e => !e.IsDeleted && e.Email.ToLower() == email.ToLower(), cancellationToken);
        if (existingEmployee is not null)
        {
            existingEmployee.UserId = user.Id;
            employeeRepository.Update(existingEmployee);
            await unitOfWork.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Linked Google user {Email} to an existing employee", email);
            return Result.Success();
        }

        var employeeCode = await BuildEmployeeCodeAsync(cancellationToken);
        await employeeRepository.AddAsync(new Employee
        {
            PublicId = Guid.NewGuid(),
            UserId = user.Id,
            EmployeeCode = employeeCode,
            FirstName = identity.FirstName,
            LastName = identity.LastName,
            Email = email,
            DepartmentId = department.Id,
            JoiningDate = DateOnly.FromDateTime(DateTime.UtcNow),
            EmploymentStatus = EmploymentStatus.Active,
            EmploymentType = EmploymentType.FullTime,
            JobTitle = "Employee",
            CreatedAt = DateTime.UtcNow,
        }, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Created Google user {Email} with the employee role", email);
        return Result.Success();
    }

    private async Task<string> BuildUniqueUsernameAsync(string email, CancellationToken cancellationToken)
    {
        var candidate = email.Length <= 64 ? email : email.Split('@')[0];
        if (candidate.Length > 64)
        {
            candidate = candidate[..64];
        }

        if (!await userRepository.Query().AnyAsync(u => u.Username == candidate, cancellationToken))
        {
            return candidate;
        }

        var suffix = Guid.NewGuid().ToString("N")[..6];
        var trimmed = candidate.Length > 57 ? candidate[..57] : candidate;
        return $"{trimmed}-{suffix}";
    }

    private async Task<string> BuildEmployeeCodeAsync(CancellationToken cancellationToken)
    {
        for (var attempt = 0; attempt < 5; attempt++)
        {
            var code = "G" + Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
            var exists = await employeeRepository.Query().AnyAsync(e => e.EmployeeCode == code, cancellationToken);
            if (!exists)
            {
                return code;
            }
        }

        return "G" + Guid.NewGuid().ToString("N")[..12].ToUpperInvariant();
    }

    private static string? ResolveLoginIdentifier(LoginRequestDto request)
    {
        if (!string.IsNullOrWhiteSpace(request.Username))
        {
            return request.Username.Trim();
        }

        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            return request.Email.Trim();
        }

        return null;
    }

    private async Task<User?> ResolveUserAsync(LoginRequestDto request, CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(request.Username))
        {
            var identifier = request.Username.Trim();
            var user = await userRepository.GetByUsernameAsync(identifier, cancellationToken);
            if (user is not null)
            {
                return user;
            }

            if (identifier.Contains('@', StringComparison.Ordinal))
            {
                return await userRepository.GetByEmailAsync(identifier, cancellationToken);
            }

            return null;
        }

        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            return await userRepository.GetByEmailAsync(request.Email.Trim(), cancellationToken);
        }

        return null;
    }

    private static Result ValidatePortalRole(User user, string? requiredRoleCode)
    {
        if (string.IsNullOrWhiteSpace(requiredRoleCode))
        {
            return Result.Success();
        }

        var required = requiredRoleCode.Trim();
        var hasRole = user.UserRoles.Any(ur =>
            ur.IsActive
            && ur.Role.IsActive
            && string.Equals(ur.Role.RoleCode, required, StringComparison.OrdinalIgnoreCase));

        return hasRole ? Result.Success() : Result.Failure(AuthMessages.PortalAccessDenied);
    }

    private static Result ValidateAccountStatus(Models.Entities.User user)
    {
        if (user.Status == UserStatus.Inactive)
        {
            return Result.Failure(AuthMessages.AccountInactive);
        }

        if (user.Status == UserStatus.Locked ||
            (user.LockedUntil.HasValue && user.LockedUntil.Value > DateTime.UtcNow))
        {
            return Result.Failure(AuthMessages.AccountLocked);
        }

        return Result.Success();
    }

    private async Task RecordFailedLoginAsync(
        Models.Entities.User user,
        CancellationToken cancellationToken)
    {
        user.FailedLoginAttempts++;
        if (user.FailedLoginAttempts >= 5)
        {
            user.LockedUntil = DateTime.UtcNow.AddMinutes(15);
            user.Status = UserStatus.Locked;
        }

        userRepository.Update(user);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureRolePermissionsLoadedAsync(
        Models.Entities.User user,
        CancellationToken cancellationToken)
    {
        foreach (var userRole in user.UserRoles.Where(ur => ur.IsActive))
        {
            if (userRole.Role.RolePermissions.Count > 0 &&
                userRole.Role.RolePermissions.All(rp => rp.Permission.Module is not null))
            {
                continue;
            }

            var roleWithPermissions = await roleRepository.GetWithPermissionsAsync(
                userRole.RoleId,
                cancellationToken);

            if (roleWithPermissions is not null)
            {
                userRole.Role = roleWithPermissions;
            }
        }
    }

    private static string BuildResetTokenKey(string token) => $"{ResetTokenPrefix}{token}";
}
