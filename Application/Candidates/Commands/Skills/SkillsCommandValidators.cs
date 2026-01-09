using FluentValidation;

namespace Application.Candidates.Commands.Skills
{
    public class AddSkillCommandValidator : AbstractValidator<AddSkillCommand>
    {
        public AddSkillCommandValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Skill name is required");

            RuleFor(x => x.Level)
                .NotEmpty().WithMessage("Skill level is required")
                .InclusiveBetween(0, 100).WithMessage("Skill level cannot be more than 100%");
        }
    }

    public class UpdateSkillCommandValidator : AbstractValidator<UpdateSkillCommand>
    {
        public UpdateSkillCommandValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Skill name is required");

            RuleFor(x => x.Level)
                .NotEmpty().WithMessage("Skill level is required")
                .InclusiveBetween(0, 100).WithMessage("Skill level cannot be more than 100%");
        }
    }
}
