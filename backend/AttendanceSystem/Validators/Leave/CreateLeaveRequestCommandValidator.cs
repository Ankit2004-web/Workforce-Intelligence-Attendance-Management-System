using AttendanceSystem.Handlers.Commands.Leave;
using FluentValidation;

namespace AttendanceSystem.Validators.Leave;

public sealed class CreateLeaveRequestCommandValidator : AbstractValidator<CreateLeaveRequestCommand>
{
    public CreateLeaveRequestCommandValidator()
    {
        RuleFor(x => x.Request.EmployeePublicId)
            .NotEmpty();

        RuleFor(x => x.Request.LeaveTypeCode)
            .NotEmpty().WithMessage("Leave type is required e.g. EL, SL, CL.");

        RuleFor(x => x.Request.StartDate)
            .NotEmpty();

        RuleFor(x => x.Request.EndDate)
            .NotEmpty()
            .GreaterThanOrEqualTo(x => x.Request.StartDate)
            .WithMessage("End date must be on or after start date.");
    }
}
