using AttendanceSystem.Handlers.Commands.Employees;
using FluentValidation;

namespace AttendanceSystem.Validators.Employees;

public sealed class CreateEmployeeCommandValidator : AbstractValidator<CreateEmployeeCommand>
{
    public CreateEmployeeCommandValidator()
    {
        RuleFor(x => x.Request.EmployeeCode)
            .NotEmpty().WithMessage("Employee code is required e.g. INFY-BLR-1042.")
            .MaximumLength(20);

        RuleFor(x => x.Request.FirstName)
            .NotEmpty().WithMessage("First name is required e.g. Rajesh.");

        RuleFor(x => x.Request.LastName)
            .NotEmpty().WithMessage("Last name is required e.g. Kumar.");

        RuleFor(x => x.Request.Email)
            .NotEmpty()
            .EmailAddress().WithMessage("Enter a valid email e.g. priya.sharma@nmrk.com.");

        RuleFor(x => x.Request.DepartmentPublicId)
            .NotEmpty().WithMessage("Department is required.");

        RuleFor(x => x.Request.JoiningDate)
            .NotEmpty().WithMessage("Joining date is required.");

        RuleFor(x => x.Request.EmploymentType)
            .NotEmpty().WithMessage("Employment type is required: Intern, Full-Time, or Contractor.");
    }
}

public sealed class UpdateEmployeeCommandValidator : AbstractValidator<UpdateEmployeeCommand>
{
    public UpdateEmployeeCommandValidator()
    {
        RuleFor(x => x.PublicId)
            .NotEmpty();

        RuleFor(x => x.Request.FirstName)
            .NotEmpty();

        RuleFor(x => x.Request.LastName)
            .NotEmpty();

        RuleFor(x => x.Request.DepartmentPublicId)
            .NotEmpty();

        RuleFor(x => x.Request.EmploymentStatus)
            .NotEmpty().WithMessage("Status is required e.g. Active, On Leave.");

        RuleFor(x => x.Request.EmploymentType)
            .NotEmpty().WithMessage("Employment type is required: Intern, Full-Time, or Contractor.");
    }
}
