using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface IMicrosoftSsoService
{
    Task<Result<GoogleIdentity>> ExchangeIdentityAsync(
        GoogleLoginRequestDto request,
        CancellationToken cancellationToken = default);
}
