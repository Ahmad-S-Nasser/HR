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

namespace Application.Common.User.Queries.ExportUserData
{
    public enum ExportFormat
    {
        Pdf,
        Docx
    }

    public record ExportUserDataQueryResult : BaseCommandResult
    {
        public byte[]? FileData { get; set; }
        public string? ContentType { get; set; }
        public string? FileName { get; set; }
    }

    public record ExportUserDataQuery(ExportFormat Format = ExportFormat.Pdf) : IRequest<ExportUserDataQueryResult>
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
            
            // Prepare DTO for PDF/DOCS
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
            else // Docx
            {
                fileData = await _exportService.GenerateDocxAsync(exportDto);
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
