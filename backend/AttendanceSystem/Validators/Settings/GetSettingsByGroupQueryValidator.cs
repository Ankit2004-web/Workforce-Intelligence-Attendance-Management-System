using AttendanceSystem.Handlers.Queries.Settings;
using FluentValidation;

namespace AttendanceSystem.Validators.Settings;

public sealed class GetSettingsByGroupQueryValidator : AbstractValidator<GetSettingsByGroupQuery>
{
    public GetSettingsByGroupQueryValidator()
    {
        RuleFor(x => x.SettingGroup)
            .NotEmpty().WithMessage("Setting group is required e.g. General, Security.");
    }
}
