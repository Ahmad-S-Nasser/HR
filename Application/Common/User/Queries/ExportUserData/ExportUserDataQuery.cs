using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Domain.Identity;
using Domain.Common;
using Application.Utilities.Models;
using Infrastructure;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;
using Domain.Common;

namespace Application.Common.User.Queries.ExportUserData
{
    public enum ExportFormat
    {
        Json,
        Pdf,
        Docx
    }

    public record ExportUserDataQueryResult : BaseCommandResult
    {
        public string? JsonData { get; set; }
        public byte[]? FileData { get; set; }
        public string? ContentType { get; set; }
        public string? FileName { get; set; }
    }

    public record ExportUserDataQuery(ExportFormat Format = ExportFormat.Json) : IRequest<ExportUserDataQueryResult>
    {
    }

    public sealed class ExportUserDataQueryHandler : IRequestHandler<ExportUserDataQuery, ExportUserDataQueryResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ApplicationDbContext _dbContext;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IDataExportService _exportService;

        public ExportUserDataQueryHandler(
            UserManager<ApplicationUser> userManager, 
            ApplicationDbContext dbContext, 
            IHttpContextAccessor httpContextAccessor,
            IDataExportService exportService)
        {
            _userManager = userManager;
            _dbContext = dbContext;
            _httpContextAccessor = httpContextAccessor;
            _exportService = exportService;
        }

        public async Task<ExportUserDataQueryResult> Handle(ExportUserDataQuery request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(JwtRegisteredClaimNames.Jti) ??
                         _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return new ExportUserDataQueryResult { IsSuccess = false, ErrorCode = ErrorCode.AccessDenied };
            }

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                return new ExportUserDataQueryResult { IsSuccess = false, ErrorCode = ErrorCode.UserNotFound };
            }

            // Fetch enriched candidate data
            var candidate = await _dbContext.Candidates
                .Include(c => c.Experience)
                .Include(c => c.Education)
                .Include(c => c.Skills)
                .Include(c => c.Certificates)
                .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

            var jobApplications = await _dbContext.JobApplications
                .Include(ja => ja.Job)
                .Where(ja => ja.CandidateId == (candidate != null ? candidate.Id : Guid.Empty))
                .ToListAsync(cancellationToken);

            var assessments = await _dbContext.AssessmentCandidates
                .Include(ac => ac.Assessment)
                .Where(ac => ac.CandidateId == (candidate != null ? candidate.Id : Guid.Empty))
                .ToListAsync(cancellationToken);

            // 1. Prepare JSON Data (original logic enriched)
            var exportData = new
            {
                Profile = new
                {
                    user.Id,
                    user.UserName,
                    user.Email,
                    user.Name,
                    user.PhoneNumber,
                    Title = candidate?.Title,
                    Summary = candidate?.Summary,
                    Location = candidate?.Location,
                    user.CreatedDate,
                    user.Language,
                    user.Timezone,
                    user.PreferredJobTypes,
                    user.PreferredDepartments,
                    user.MinSalary,
                    user.MaxSalary
                },
                Experience = candidate?.Experience.Select(e => new { e.Company, e.Position, e.StartDate, e.EndDate, e.Location, e.Description }),
                Education = candidate?.Education.Select(e => new { e.Institution, e.Degree, e.StartDate, e.EndDate, e.Location }),
                Skills = candidate?.Skills.Select(s => new { s.Name, s.Level, s.Category }),
                Certificates = candidate?.Certificates.Select(c => new { c.Name, c.Issuer, c.Date, c.Url }),
                JobApplications = jobApplications.Select(ja => new
                {
                    ja.Id,
                    JobTitle = ja.Job?.Title,
                    ja.AppliedDate,
                    ja.Status
                }),
                Assessments = assessments.Select(ac => new
                {
                    ac.Id,
                    AssessmentTitle = ac.Assessment?.Title,
                    ac.AssignedDate,
                    ac.CompletedDate,
                    ac.Status,
                    ac.Score
                })
            };

            if (request.Format == ExportFormat.Json)
            {
                var json = JsonSerializer.Serialize(exportData, new JsonSerializerOptions { WriteIndented = true });
                return new ExportUserDataQueryResult
                {
                    IsSuccess = true,
                    JsonData = json
                };
            }

            // 2. Prepare DTO for PDF/DOCS
            var nameParts = (user.Name ?? "User").Split(' ', 2);
            var exportDto = new UserDataExportDto
            {
                FirstName = nameParts[0],
                LastName = nameParts.Length > 1 ? nameParts[1] : "",
                Email = user.Email ?? "",
                Phone = user.PhoneNumber ?? candidate?.Phone ?? "",
                Title = candidate?.Title ?? "",
                ProfessionalSummary = candidate?.Summary ?? "",
                Location = candidate?.Location ?? "",
                WorkExperience = candidate?.Experience.Select(e => new ExperienceDto
                {
                    Company = e.Company,
                    Position = e.Position,
                    StartDate = e.StartDate,
                    EndDate = e.EndDate,
                    Location = e.Location,
                    Description = e.Description
                }).ToList() ?? new(),
                Education = candidate?.Education.Select(e => new EducationDto
                {
                    Institution = e.Institution,
                    Degree = e.Degree,
                    StartDate = e.StartDate,
                    EndDate = e.EndDate,
                    Location = e.Location
                }).ToList() ?? new(),
                Skills = candidate?.Skills.Select(s => new SkillDto
                {
                    Name = s.Name,
                    Level = s.Level,
                    Category = s.Category
                }).ToList() ?? new(),
                Certificates = candidate?.Certificates.Select(c => new CertificateDto
                {
                    Name = c.Name,
                    Issuer = c.Issuer,
                    Date = c.Date,
                    Url = c.Url
                }).ToList() ?? new()
            };

            byte[] fileData;
            string contentType;
            string fileName;

            if (request.Format == ExportFormat.Pdf)
            {
                fileData = await _exportService.GeneratePdfAsync(exportDto);
                contentType = "application/pdf";
                fileName = $"user_data_{user.Email}.pdf";
            }
            else // Docs
            {
                fileData = await _exportService.GenerateDocsAsync(exportDto);
                contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                fileName = $"user_data_{user.Email}.docx";
            }

            return new ExportUserDataQueryResult
            {
                IsSuccess = true,
                FileData = fileData,
                ContentType = contentType,
                FileName = fileName
            };
        }
    }
}
