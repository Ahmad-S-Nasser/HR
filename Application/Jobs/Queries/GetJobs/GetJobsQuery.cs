using Application.Utilities.Extensions;
using Application.Utilities.Filter;
using Application.Utilities.Models;
using Application.Utilities.Sort;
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

namespace Application.Jobs.Queries.GetJobs
{
    public record GetJobsQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<JobListVM>>>
    {
        public bool? PublishedOnly { get; set; }
        public bool? ExcludeApplied { get; set; }
    }

    public record JobListVM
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

        // Company Details
        public string? CompanyName { get; set; }
        public string? CompanyLogoUrl { get; set; }
        public int ApplicantsCount { get; set; }

        // Structured Job Description
        public string? AboutThisJob { get; set; }
        public List<string>? Responsibilities { get; set; }
        public List<string>? Qualifications { get; set; }
        public JobType JobType { get; set; }
        public string? Location { get; set; }
        public bool IsApplied { get; set; }
        public string? ApplicationStatus { get; set; }
        public bool IsBookmarked { get; set; }
    }

    // Internal DTO for database query
    internal record JobListDbDto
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
        public string? CompanyName { get; set; }
        public string? CompanyLogoUrl { get; set; }
        public int ApplicantsCount { get; set; }
        public string? AboutThisJob { get; set; }
        public string? ResponsibilitiesJson { get; set; }
        public string? QualificationsJson { get; set; }
        public JobType JobType { get; set; }
        public string? Location { get; set; }
    }

    public class GetJobsQueryHandler : IRequestHandler<GetJobsQuery, BaseQueryResult<BasePaginatedList<JobListVM>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public GetJobsQueryHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            this._context = context;
            this._userService = userService;
        }

        public async Task<BaseQueryResult<BasePaginatedList<JobListVM>>> Handle(GetJobsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                // First get the paginated data from DB
                var user = await _userService.GetCurrentUserAsync();
                
                var query = _context.Job
                    .Include(j => j.CreatedBy)
                        .ThenInclude(u => u.Company)
                    .AsQueryable();

                // If user belongs to a company, unrestricted access to their own jobs
                // Otherwise (candidates/public), regular access (handled by further filters or lack thereof)
                if (user != null && user.CompanyId.HasValue && user.CompanyId != Guid.Empty)
                {
                    query = query.Where(j => j.CreatedBy.CompanyId == user.CompanyId);
                }

                IQueryable<JobListDbDto> dbJobs = query
                    .Search(request.SearchTerm)
                    .Select(j => new JobListDbDto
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
                        CompanyName = j.CreatedBy.Company.Name,
                        CompanyLogoUrl = j.CreatedBy.Company.LogoUrl,
                        ApplicantsCount = _context.JobApplications.Count(ja => ja.JobId == j.Id),
                        AboutThisJob = j.AboutThisJob,
                        ResponsibilitiesJson = j.Responsibilities,
                        QualificationsJson = j.Qualifications,
                        JobType = j.JobType,
                        Location = j.Location
                    })
                    .Filter(request.Filters);

                if (request.PublishedOnly == true)
                {
                    dbJobs = dbJobs.Where(j => j.Status == JobStatus.Published);
                }

                var candidate = user != null
                    ? await _context.Candidates.FirstOrDefaultAsync(c => c.UserId == user.Id, cancellationToken)
                    : null;

                if (request.ExcludeApplied == true && candidate != null)
                {
                    dbJobs = dbJobs.Where(j => !_context.JobApplications
                        .Any(ja => ja.CandidateId == candidate.Id && ja.JobId == j.Id));
                }

                var paginatedDbJobs = await dbJobs
                    .Sort(request.Sorts)
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                // Get applied job status for the current user to populate IsApplied and ApplicationStatus flags
                var appliedJobs = candidate != null
                    ? await _context.JobApplications
                        .Where(ja => ja.CandidateId == candidate.Id)
                        .ToDictionaryAsync(ja => ja.JobId, ja => ja.Status.ToString(), cancellationToken)
                    : new Dictionary<Guid, string>();

                // Get bookmarked jobs for the current user
                var jobIds = paginatedDbJobs.Items.Select(j => j.Id).ToList();
                var bookmarkedJobIds = user != null && jobIds.Any()
                    ? await _context.BookmarkedVacancies
                        .Where(bv => bv.UserId == user.Id && jobIds.Contains(bv.JobId))
                        .Select(bv => bv.JobId)
                        .ToListAsync(cancellationToken)
                    : new List<Guid>();
                var bookmarkedJobIdsSet = new HashSet<Guid>(bookmarkedJobIds);

                // Map to JobListVM with JSON deserialization
                var mappedItems = paginatedDbJobs.Items.Select(dbJob => new JobListVM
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
                    CompanyName = dbJob.CompanyName,
                    CompanyLogoUrl = dbJob.CompanyLogoUrl,
                    ApplicantsCount = dbJob.ApplicantsCount,
                    AboutThisJob = dbJob.AboutThisJob,
                    Responsibilities = TryDeserializeJsonArray(dbJob.ResponsibilitiesJson),
                    Qualifications = TryDeserializeJsonArray(dbJob.QualificationsJson),
                    JobType = dbJob.JobType,
                    Location = dbJob.Location,
                    IsApplied = appliedJobs.ContainsKey(dbJob.Id),
                    ApplicationStatus = appliedJobs.GetValueOrDefault(dbJob.Id),
                    IsBookmarked = bookmarkedJobIdsSet.Contains(dbJob.Id)
                }).ToList();

                var jobs = new BasePaginatedList<JobListVM>(
                    mappedItems, 
                    paginatedDbJobs.TotalCount, 
                    paginatedDbJobs.PageNumber, 
                    request.PageSize);
              
                return new BaseQueryResult<BasePaginatedList<JobListVM>>
                {
                    IsSuccess = true,
                    Data = jobs,
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<JobListVM>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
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
}
