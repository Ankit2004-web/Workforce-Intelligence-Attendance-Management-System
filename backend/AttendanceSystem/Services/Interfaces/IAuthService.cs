using AttendanceSystem.Models.Common;

using AttendanceSystem.DTOs.Auth;



namespace AttendanceSystem.Services.Interfaces;



public interface IAuthService

{

    Task<Result<LoginResponseDto>> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);



    Task<Result<LoginResponseDto>> RefreshTokenAsync(RefreshTokenDto request, CancellationToken cancellationToken = default);



    Task<Result<CurrentUserDto>> GetCurrentUserAsync(CancellationToken cancellationToken = default);

    Task<Result> ForgotPasswordAsync(string email, CancellationToken cancellationToken = default);

    Task<Result> ResetPasswordAsync(string token, string newPassword, CancellationToken cancellationToken = default);

    Task<Result> ChangePasswordAsync(
        Guid userPublicId,
        string currentPassword,
        string newPassword,
        CancellationToken cancellationToken = default);

    Task<Result<CurrentUserDto>> UpdateProfilePictureAsync(
        string? profilePictureUrl,
        CancellationToken cancellationToken = default);

    Task<Result<LoginResponseDto>> LoginWithExternalEmailAsync(
        GoogleIdentity identity,
        CancellationToken cancellationToken = default);

}


