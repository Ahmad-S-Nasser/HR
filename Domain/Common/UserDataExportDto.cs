using System;
using System.Collections.Generic;

namespace Domain.Common
{
    public class UserDataExportDto
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Title { get; set; }
        public string ProfessionalSummary { get; set; }
        public string Location { get; set; }

        public List<ExperienceDto> WorkExperience { get; set; } = new();
        public List<EducationDto> Education { get; set; } = new();
        public List<SkillDto> Skills { get; set; } = new();
        public List<CertificateDto> Certificates { get; set; } = new();
    }

    public class ExperienceDto
    {
        public string Company { get; set; }
        public string Position { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
        public string Description { get; set; }
    }

    public class EducationDto
    {
        public string Institution { get; set; }
        public string Degree { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string Location { get; set; }
    }

    public class SkillDto
    {
        public string Name { get; set; }
        public int Level { get; set; }
        public string Category { get; set; }
    }

    public class CertificateDto
    {
        public string Name { get; set; }
        public string Issuer { get; set; }
        public string Date { get; set; }
        public string CredentialId { get; set; }
        public string Url { get; set; }
    }
}
