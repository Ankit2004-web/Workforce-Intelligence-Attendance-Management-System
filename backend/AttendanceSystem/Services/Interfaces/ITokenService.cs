using AttendanceSystem.Models.Common;

namespace AttendanceSystem.Services.Interfaces;

public interface ITokenService
{
    AuthTokenPair GenerateTokens(AuthTokenContext context);

    Guid? GetUserPublicIdFromRefreshToken(string refreshToken);
}
