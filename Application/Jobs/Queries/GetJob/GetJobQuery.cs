using Application.Jobs.Queries.GetJob;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Application.Jobs.Queries.GetJob
{
    public record GetJobQuery : IRequest<BaseQueryResult<JobVM>>
    {
        public Guid Id { get; set; }
    }

    public record JobVM
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        public string ExperienceRange => EndExperienceRange >= 100 
            ? $"{StartExperienceRange}+" 
            : $"{StartExperienceRange}-{EndExperienceRange}";
        public string? Email { get; set; }
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        public decimal? Price { get; set; }
        public JobStatus Status { get; set; }
        public DateTime? StatusChangedDate { get; set; }
        public DateTime? CreatedDate { get; set; }

        // Structured Job Description
        public string? AboutThisJob { get; set; }
        public List<string>? Responsibilities { get; set; }
        public List<string>? Qualifications { get; set; }
        public JobBenefits? Benefits { get; set; }
        public string? EmailSubject { get; set; }
        public bool IsApplied { get; set; }
        public bool IsBookmarked { get; set; }
        public string? Location { get; set; }
    }

    // Internal DTO for database query
    internal record JobDbDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        public string? Email { get; set; }
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        public decimal? Price { get; set; }
        public JobStatus Status { get; set; }
        public DateTime? StatusChangedDate { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string? AboutThisJob { get; set; }
        public string? ResponsibilitiesJson { get; set; }
        public string? QualificationsJson { get; set; }
        public string? BenefitsJson { get; set; }
        public string? EmailSubject { get; set; }
        public string? Location { get; set; }
    }
    }

public class GetJobQueryHandler : IRequestHandler<GetJobQuery, BaseQueryResult<JobVM>>
{
    private readonly ApplicationDbContext _context;
    private readonly Application.Services.UserService.IUserService _userService;

    public GetJobQueryHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
    {
        this._context = context;
        this._userService = userService;
    }

    public async Task<BaseQueryResult<JobVM>> Handle(GetJobQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var dbJob = await _context.Job
                .Where(j => j.Id == request.Id)
                .Select(j => new JobDbDto
                {
                    AdditionalInfo = j.AdditionalInfo,
                    Department = j.Department,
                    Director = j.Director,
                    Email = j.Email,
                    EndExperienceRange = j.EndExperienceRange,
                    Id = j.Id,
                    Price = j.Price,
                    StartExperienceRange = j.StartExperienceRange,
                    Title = j.Title,
                    Status = j.Status,
                    StatusChangedDate = j.StatusChangedDate,
                    CreatedDate = j.CreatedDate,
                    AboutThisJob = j.AboutThisJob,
                    ResponsibilitiesJson = j.Responsibilities,
                    QualificationsJson = j.Qualifications,
                    BenefitsJson = j.Benefits,
                    EmailSubject = j.EmailSubject,
                    Location = j.Location
                })
                .FirstOrDefaultAsync(cancellationToken);

            if (dbJob == null)
            {
                return new BaseQueryResult<JobVM>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.NotFound,
                    Errors = { "Job Not Found" }
                };
            }

            // Check if the current user has applied
            var user = await _userService.GetCurrentUserAsync();
            var candidate = user != null
                ? await _context.Candidates.FirstOrDefaultAsync(c => c.UserId == user.Id, cancellationToken)
                : null;

            bool isApplied = false;
            if (candidate != null)
            {
                isApplied = await _context.JobApplications
                    .AnyAsync(ja => ja.CandidateId == candidate.Id && ja.JobId == request.Id, cancellationToken);
            }

            bool isBookmarked = false;
            if (user != null)
            {
                isBookmarked = await _context.BookmarkedVacancies
                    .AnyAsync(b => b.UserId == user.Id && b.JobId == request.Id, cancellationToken);
            }

            // Map to JobVM and deserialize JSON fields
            var job = new JobVM
            {
                Id = dbJob.Id,
                Title = dbJob.Title,
                StartExperienceRange = dbJob.StartExperienceRange,
                EndExperienceRange = dbJob.EndExperienceRange,
                Email = dbJob.Email,
                Director = dbJob.Director,
                Department = dbJob.Department,
                AdditionalInfo = dbJob.AdditionalInfo,
                Price = dbJob.Price,
                Status = dbJob.Status,
                StatusChangedDate = dbJob.StatusChangedDate,
                CreatedDate = dbJob.CreatedDate,
                AboutThisJob = dbJob.AboutThisJob,
                Responsibilities = TryDeserializeJsonArray(dbJob.ResponsibilitiesJson),
                Qualifications = TryDeserializeJsonArray(dbJob.QualificationsJson),
                Benefits = !string.IsNullOrEmpty(dbJob.BenefitsJson) 
                    ? JsonSerializer.Deserialize<JobBenefits>(dbJob.BenefitsJson) 
                    : null,
                EmailSubject = dbJob.EmailSubject,
                IsApplied = isApplied,
                IsBookmarked = isBookmarked,
                Location = dbJob.Location
            };

            return new BaseQueryResult<JobVM>
            {
                IsSuccess = true,
                Data = job,
            };
        }
        catch (Exception ex)
        {
            return new BaseQueryResult<JobVM>
            {
                IsSuccess = false,
                ErrorCode = Domain.Common.ErrorCode.Error,
                Errors = { ex.Message }
            };
        }
    }

    // Helper method to safely deserialize JSON arrays, handling non-JSON text
    private static List<string>? TryDeserializeJsonArray(string? json)
    {
        if (string.IsNullOrEmpty(json))
            return null;

        // Check if it looks like a JSON array
        var trimmed = json.Trim();
        if (!trimmed.StartsWith("["))
        {
            // Not JSON - return as single item list if it has content
            return new List<string> { json };
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(json);
        }
        catch
        {
            // If deserialization fails, return as single item
            return new List<string> { json };
        }
    }
}

public class JobBenefits
{
    public List<string> HealthWellness { get; set; } = new();
    public List<string> WorkLifeBalance { get; set; } = new();
    public List<string> ProfessionalGrowth { get; set; } = new();
    public List<string> Financial { get; set; } = new();
}
