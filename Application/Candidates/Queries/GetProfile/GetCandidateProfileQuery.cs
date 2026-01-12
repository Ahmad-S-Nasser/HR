using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using AutoMapper; 
using System.IdentityModel.Tokens.Jwt;

namespace Application.Candidates.Queries.GetProfile
{
    public record CandidateProfileDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Location { get; set; }
        public string Title { get; set; }
        public string Summary { get; set; }
        public string ImageUrl { get; set; } // From User or separate storage

        public List<ExperienceDto> Experience { get; set; } = new();
        public List<EducationDto> Education { get; set; } = new();
        public List<SkillDto> Skills { get; set; } = new();
        public List<CertificateDto> Certificates { get; set; } = new();

        public bool HasCv { get; set; }
        public int ApplicationCount { get; set; }
    }

    public record ExperienceDto(Guid Id, string Company, string Position, string StartDate, string EndDate, string Location, string Description, List<string> Skills);
    public record EducationDto(Guid Id, string Institution, string Degree, string StartDate, string EndDate, string Location, string? Gpa);
    public record SkillDto(Guid Id, string Name, int Level, string Category);
    public record CertificateDto(Guid Id, string Name, string Issuer, string Date, string? CredentialId, string? Url);

    public record GetCandidateProfileQueryResult : BaseCommandResult
    {
        public CandidateProfileDto Profile { get; set; }
    }

    public record GetCandidateProfileQuery : IRequest<GetCandidateProfileQueryResult>
    {
    }

    public class GetCandidateProfileQueryHandler : IRequestHandler<GetCandidateProfileQuery, GetCandidateProfileQueryResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
         private readonly Application.Services.File.AttachmentService _attachmentService; // Access via service if needed

        public GetCandidateProfileQueryHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor, Application.Services.File.LocalFiletService localFileService)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
            _attachmentService = new Application.Services.File.AttachmentService(localFileService);

        }

        public async Task<GetCandidateProfileQueryResult> Handle(GetCandidateProfileQuery request, CancellationToken cancellationToken)
        {
             try
            {
                var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
                if (string.IsNullOrEmpty(userId))
                {
                    return new GetCandidateProfileQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "User not authenticated" } };
                }

                // We need to join with User to get Image and basic info if Candidate record incomplete
                var candidate = await _context.Candidates
                    .Include(c => c.Experience)
                    .Include(c => c.Education)
                    .Include(c => c.Skills)
                    .Include(c => c.Certificates)
                    .Include(c => c.User)
                    .Include(c => c.CandidateCv)
                    .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

                if (candidate == null)
                {
                     // Return basic from User if no candidate profile yet, or empty
                     // For now let's return "Not Found" or empty safe object
                     // Better to create one or return partial
                     var user = await _context.Users.FindAsync(userId);
                     if(user == null) return new GetCandidateProfileQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound };

                     candidate = new Candidate { UserId = userId, Name = user.Name, Email = user.Email };
                }

                // Get Image URL
                var imageRes = await _attachmentService.GetFilesUrlAsync(Path.Combine("profiles/pic", userId));
                string imageUrl = imageRes.IsSuccess && imageRes.Urls.Any() ? imageRes.Urls.First() : "";

                var profile = new CandidateProfileDto
                {
                    Id = candidate.Id,
                    Name = candidate.User?.Name ?? candidate.Name,
                    Email = candidate.User?.Email ?? candidate.Email,
                    Phone = candidate.Phone ?? candidate.User?.PhoneNumber ?? "",
                    Location = candidate.Location ?? "",
                    Title = candidate.Title ?? "",
                    Summary = candidate.Summary ?? "",
                    ImageUrl = imageUrl,
                    
                    Experience = candidate.Experience?.Select(e => new ExperienceDto(e.Id, e.Company, e.Position, e.StartDate, e.EndDate, e.Location, e.Description, e.Skills)).ToList() ?? new(),
                    Education = candidate.Education?.Select(e => new EducationDto(e.Id, e.Institution, e.Degree, e.StartDate, e.EndDate, e.Location, e.Gpa)).ToList() ?? new(),
                    Skills = candidate.Skills?.Select(s => new SkillDto(s.Id, s.Name, s.Level, s.Category)).ToList() ?? new(),
                    Certificates = candidate.Certificates?.Select(c => new CertificateDto(c.Id, c.Name, c.Issuer, c.Date, c.CredentialId, c.Url)).ToList() ?? new(),

                    HasCv = candidate.CandidateCv != null,
                    ApplicationCount = await _context.JobApplications.CountAsync(a => a.CandidateId == candidate.Id, cancellationToken)
                };

                return new GetCandidateProfileQueryResult { IsSuccess = true, Profile = profile };
            }
             catch (Exception ex)
            {
                return new GetCandidateProfileQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message } };
            }
        }
    }
}
