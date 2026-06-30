using AttendanceSystem.Handlers.Commands.Auth;
using FluentValidation;

namespace AttendanceSystem.Validators.Auth;

public sealed class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    private static readonly string[] PortalRoles = ["admin", "hr", "manager", "employee"];

    public LoginCommandValidator()
    {
        RuleFor(x => x.Request)
            .Must(r => !string.IsNullOrWhiteSpace(r.Email) || !string.IsNullOrWhiteSpace(r.Username))
            .WithMessage("Email or username is required.");

        When(x => !string.IsNullOrWhiteSpace(x.Request.Email), () =>
        {
            RuleFor(x => x.Request.Email!)
                .EmailAddress().WithMessage("Enter a valid corporate email e.g. ankit.biswas@nmrk.com.");
        });

        RuleFor(x => x.Request.Password)
            .NotEmpty().WithMessage("Password is required.")
            .MinimumLength(6).WithMessage("Password must be at least 6 characters.");

        When(x => !string.IsNullOrWhiteSpace(x.Request.RequiredRoleCode), () =>
        {
            RuleFor(x => x.Request.RequiredRoleCode!)
                .Must(code => PortalRoles.Contains(code.Trim(), StringComparer.OrdinalIgnoreCase))
                .WithMessage("Invalid portal role.");
        });
    }
}
