using FluentValidation;
using System;

namespace Application.Candidates.Commands.Education
{
    public class AddEducationCommandValidator : AbstractValidator<AddEducationCommand>
    {
        public AddEducationCommandValidator()
        {
            RuleFor(x => x.Degree)
                .NotEmpty().WithMessage("Degree is required");

            RuleFor(x => x.Institution)
                .NotEmpty().WithMessage("Institution is required");

            RuleFor(x => x.StartDate)
                .NotEmpty().WithMessage("Start date is required")
                .Must(BeAValidDate).WithMessage("Start date must be a valid date");

            RuleFor(x => x.EndDate)
                .NotEmpty().WithMessage("End date is required")
                .Must(BeAValidDate).WithMessage("End date must be a valid date")
                .Must((model, endDate) => !BeAfterToday(endDate)).WithMessage("End date cannot be in the future");

            RuleFor(x => x)
                .Must(x => !IsStartDateAfterEndDate(x.StartDate, x.EndDate))
                .WithMessage("Start date cannot be after end date")
                .When(x => !string.IsNullOrEmpty(x.StartDate) && !string.IsNullOrEmpty(x.EndDate));
        }

        private bool BeAValidDate(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return false;
            if (date.Equals("Present", StringComparison.OrdinalIgnoreCase)) return true;
            return DateTime.TryParse(date, out _);
        }

        private bool BeAfterToday(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return false;
            if (date.Equals("Present", StringComparison.OrdinalIgnoreCase)) return false;
            
            if (DateTime.TryParse(date, out DateTime parsedDate))
            {
                return parsedDate.Date > DateTime.UtcNow.Date;
            }
            return false;
        }

        private bool IsStartDateAfterEndDate(string startDate, string endDate)
        {
            if (endDate.Equals("Present", StringComparison.OrdinalIgnoreCase)) return false;
            
            if (DateTime.TryParse(startDate, out DateTime start) && DateTime.TryParse(endDate, out DateTime end))
            {
                return start.Date > end.Date;
            }
            return false;
        }
    }

    public class UpdateEducationCommandValidator : AbstractValidator<UpdateEducationCommand>
    {
        public UpdateEducationCommandValidator()
        {
            RuleFor(x => x.Degree)
                .NotEmpty().WithMessage("Degree is required");

            RuleFor(x => x.Institution)
                .NotEmpty().WithMessage("Institution is required");

            RuleFor(x => x.StartDate)
                .NotEmpty().WithMessage("Start date is required")
                .Must(BeAValidDate).WithMessage("Start date must be a valid date");

            RuleFor(x => x.EndDate)
                .NotEmpty().WithMessage("End date is required")
                .Must(BeAValidDate).WithMessage("End date must be a valid date")
                .Must((model, endDate) => !BeAfterToday(endDate)).WithMessage("End date cannot be in the future");

            RuleFor(x => x)
                .Must(x => !IsStartDateAfterEndDate(x.StartDate, x.EndDate))
                .WithMessage("Start date cannot be after end date")
                .When(x => !string.IsNullOrEmpty(x.StartDate) && !string.IsNullOrEmpty(x.EndDate));
        }

        private bool BeAValidDate(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return false;
            if (date.Equals("Present", StringComparison.OrdinalIgnoreCase)) return true;
            return DateTime.TryParse(date, out _);
        }

        private bool BeAfterToday(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return false;
            if (date.Equals("Present", StringComparison.OrdinalIgnoreCase)) return false;
            
            if (DateTime.TryParse(date, out DateTime parsedDate))
            {
                return parsedDate.Date > DateTime.UtcNow.Date;
            }
            return false;
        }

        private bool IsStartDateAfterEndDate(string startDate, string endDate)
        {
            if (endDate.Equals("Present", StringComparison.OrdinalIgnoreCase)) return false;
            
            if (DateTime.TryParse(startDate, out DateTime start) && DateTime.TryParse(endDate, out DateTime end))
            {
                return start.Date > end.Date;
            }
            return false;
        }
    }
}
