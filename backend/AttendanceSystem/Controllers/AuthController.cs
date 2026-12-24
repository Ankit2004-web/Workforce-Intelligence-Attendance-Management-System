using AttendanceSystem.Models.Common;
using AttendanceSystem.Handlers.Commands.Auth;
using AttendanceSystem.DTOs.Auth;
using AttendanceSystem.Handlers.Queries.Auth;
using AttendanceSystem.Services.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/auth")] //api/auth
public sealed class AuthController(
    IMediator mediator,
    IAuthService authService,
    IGoogleSsoService googleSsoService,
    IMicrosoftSsoService microsoftSsoService,
    ISettingsService settingsService,
    ICurrentUserService currentUserService) : ControllerBase{
    [HttpPost("login")] // login endpoint POST /api/auth/login
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ApiResponse<LoginResponseDto>>> Login( // handles login requests.
        [FromBody] LoginRequestDto request, // Read data from request body.
        CancellationToken cancellationToken) // used to cancel long - running requests.
    {
        var result = await mediator.Send(new LoginCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return Unauthorized(ApiResponse<LoginResponseDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LoginResponseDto>.Ok(result.Value!));
    }

    [HttpPost("refresh")] //POST /api/auth/refresh
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ApiResponse<LoginResponseDto>>> Refresh(
        [FromBody] RefreshTokenDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new RefreshTokenCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return Unauthorized(ApiResponse<LoginResponseDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LoginResponseDto>.Ok(result.Value!));
    }

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<CurrentUserDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<CurrentUserDto>>> GetCurrentUser(
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetCurrentUserQuery(), cancellationToken);

        if (!result.IsSuccess)
        {
            return Unauthorized(ApiResponse<CurrentUserDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<CurrentUserDto>.Ok(result.Value!));
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse>> ForgotPassword(
        [FromBody] ForgotPasswordDto request,
        CancellationToken cancellationToken)
    {
        var result = await authService.ForgotPasswordAsync(request.Email, cancellationToken);
        return Ok(ApiResponse.FromResult(result, "If this email exists, a reset token has been generated."));
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> ResetPassword(
        [FromBody] ResetPasswordDto request,
        CancellationToken cancellationToken)
    {
        var result = await authService.ResetPasswordAsync(request.Token, request.NewPassword, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("Password has been reset."));
    }

    [HttpPost("change-password")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse>> ChangePassword(
        [FromBody] ChangePasswordDto request,
        CancellationToken cancellationToken)
    {
        if (!currentUserService.UserId.HasValue)
        {
            return Unauthorized(ApiResponse.Fail("Authenticated user context is missing."));
        }

        var result = await authService.ChangePasswordAsync(
            currentUserService.UserId.Value,
            request.CurrentPassword,
            request.NewPassword,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse.Fail(result.Error!));
        }

        return Ok(ApiResponse.Ok("Password changed successfully."));
    }

    [HttpPut("profile-picture")]
    [HttpPost("profile-picture")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<CurrentUserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<CurrentUserDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<CurrentUserDto>>> UpdateProfilePicture(
        [FromBody] UpdateProfilePictureDto request,
        CancellationToken cancellationToken)
    {
        var result = await authService.UpdateProfilePictureAsync(
            request.ProfilePictureUrl,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<CurrentUserDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<CurrentUserDto>.Ok(result.Value!));
    }

    [HttpGet("sso-config")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<SsoPublicConfigDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<SsoPublicConfigDto>>> GetSsoConfig(
        CancellationToken cancellationToken)
    {
        var result = await settingsService.GetSsoPublicConfigAsync(cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<SsoPublicConfigDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<SsoPublicConfigDto>.Ok(result.Value!));
    }

    [HttpPost("google")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ApiResponse<LoginResponseDto>>> GoogleLogin(
        [FromBody] GoogleLoginRequestDto request,
        CancellationToken cancellationToken)
    {
        var identityResult = await googleSsoService.ExchangeIdentityAsync(request, cancellationToken);
        if (!identityResult.IsSuccess)
        {
            return Unauthorized(ApiResponse<LoginResponseDto>.Fail(identityResult.Error!));
        }

        var result = await authService.LoginWithExternalEmailAsync(identityResult.Value!, cancellationToken);
        if (!result.IsSuccess)
        {
            return Unauthorized(ApiResponse<LoginResponseDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LoginResponseDto>.Ok(result.Value!));
    }

    [HttpPost("microsoft")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ApiResponse<LoginResponseDto>>> MicrosoftLogin(
        [FromBody] GoogleLoginRequestDto request,
        CancellationToken cancellationToken)
    {
        var identityResult = await microsoftSsoService.ExchangeIdentityAsync(request, cancellationToken);
        if (!identityResult.IsSuccess)
        {
            return Unauthorized(ApiResponse<LoginResponseDto>.Fail(identityResult.Error!));
        }

        var result = await authService.LoginWithExternalEmailAsync(identityResult.Value!, cancellationToken);
        if (!result.IsSuccess)
        {
            return Unauthorized(ApiResponse<LoginResponseDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<LoginResponseDto>.Ok(result.Value!));
    }
}