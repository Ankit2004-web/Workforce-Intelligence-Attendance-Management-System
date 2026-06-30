using AttendanceSystem.Helpers.Constants;
using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Repositories.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Helpers;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Models.Enums;
using AttendanceSystem.Helpers.Notifications;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AttendanceSystem.Services.Implementations;

public class AuthService(
    IUserRepository userRepository,
    IRoleRepository roleRepository,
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
