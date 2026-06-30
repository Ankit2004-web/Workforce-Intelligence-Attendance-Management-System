using AttendanceSystem.Handlers.Commands.Attendance;
using FluentValidation;

namespace AttendanceSystem.Validators.Attendance;

public sealed class CheckInCommandValidator : AbstractValidator<CheckInCommand>
{
    public CheckInCommandValidator()
    {
        RuleFor(x => x.Request.EmployeePublicId)
            .NotEmpty().WithMessage("Employee is required.");

        RuleFor(x => x.Request.CheckInTime)
            .NotEmpty().WithMessage("Check-in time is required.");
    }
}

public sealed class CheckOutCommandValidator : AbstractValidator<CheckOutCommand>
{
    public CheckOutCommandValidator()
    {
        RuleFor(x => x.Request.EmployeePublicId)
            .NotEmpty();

        RuleFor(x => x.Request.CheckOutTime)
            .NotEmpty();
    }
}
