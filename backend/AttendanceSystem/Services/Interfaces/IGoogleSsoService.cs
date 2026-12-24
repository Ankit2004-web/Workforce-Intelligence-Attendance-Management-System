using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface IGoogleSsoService
{
    Task<Result<GoogleIdentity>> ExchangeIdentityAsync(
        GoogleLoginRequestDto request,
        CancellationToken cancellationToken = default);
}
