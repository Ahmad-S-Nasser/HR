using FluentValidation;
using System;

namespace Application.Candidates.Commands.Certificates
{
    public class AddCertificateCommandValidator : AbstractValidator<AddCertificateCommand>
    {
        public AddCertificateCommandValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Certificate name is required");

            RuleFor(x => x.Issuer)
                .NotEmpty().WithMessage("Issuer is required");

            RuleFor(x => x.Date)
                .NotEmpty().WithMessage("Date is required")
                .Must(BeAValidDate).WithMessage("Date must be in a valid date format")
                .Must(NotBeInFuture).WithMessage("Date cannot be in the future");
        }

        private bool BeAValidDate(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return false;
            return DateTime.TryParse(date, out _);
        }

        private bool NotBeInFuture(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return true;
            
            if (DateTime.TryParse(date, out DateTime parsedDate))
            {
                return parsedDate.Date <= DateTime.UtcNow.Date;
            }
            return true;
        }
    }

    public class UpdateCertificateCommandValidator : AbstractValidator<UpdateCertificateCommand>
    {
        public UpdateCertificateCommandValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Certificate name is required");

            RuleFor(x => x.Issuer)
                .NotEmpty().WithMessage("Issuer is required");

            RuleFor(x => x.Date)
                .NotEmpty().WithMessage("Date is required")
                .Must(BeAValidDate).WithMessage("Date must be in a valid date format")
                .Must(NotBeInFuture).WithMessage("Date cannot be in the future");
        }

        private bool BeAValidDate(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return false;
            return DateTime.TryParse(date, out _);
        }

        private bool NotBeInFuture(string date)
        {
            if (string.IsNullOrWhiteSpace(date)) return true;
            
            if (DateTime.TryParse(date, out DateTime parsedDate))
            {
                return parsedDate.Date <= DateTime.UtcNow.Date;
            }
            return true;
        }
    }
}
