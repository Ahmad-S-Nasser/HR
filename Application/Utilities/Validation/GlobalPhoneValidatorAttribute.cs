using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace Application.Utilities.Validation
{
    public class GlobalPhoneValidatorAttribute : ValidationAttribute
    {
        private static readonly Dictionary<string, Regex> _countryRegexes = new()
        {
            // Egypt: Starts with +20, followed by 1, then 0,1,2,5, then 8 digits.
            // Example: +201012345678
            { "+20", new Regex(@"^\+201[0-2,5]{1}[0-9]{8}$") }
        };

        protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
        {
            if (value is null)
            {
                // Let [Required] handle nulls if needed
                return ValidationResult.Success;
            }

            var phoneNumber = value as string;
            if (string.IsNullOrEmpty(phoneNumber))
            {
                return ValidationResult.Success;
            }

            foreach (var country in _countryRegexes)
            {
                if (phoneNumber.StartsWith(country.Key))
                {
                    if (country.Value.IsMatch(phoneNumber))
                    {
                        return ValidationResult.Success;
                    }
                    else
                    {
                        return new ValidationResult($"Invalid phone number format for country code {country.Key}.");
                    }
                }
            }

            // If we don't recognize the prefix, we can decided to fail or allow generic validation.
            // For now, based on requirements, we might only support listed countries.
            // Or we can return success if we want to allow other countries without strict validation.
            // "so make it for now and we support future added countries" implies we enforce what we know.
            
            // Generic validation for other countries (E.164 format approx: +[1-9] followed by 7-14 digits)
            var genericRegex = new Regex(@"^\+[1-9]\d{7,14}$");
            if (genericRegex.IsMatch(phoneNumber))
            {
                return ValidationResult.Success;
            }

            return new ValidationResult("Phone number country code is not currently supported or format is invalid.");
        }
    }
}
