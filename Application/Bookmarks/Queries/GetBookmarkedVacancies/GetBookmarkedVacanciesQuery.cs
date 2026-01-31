using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Application.Utilities.Sort;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Bookmarks.Queries.GetBookmarkedVacancies
{
    public record GetBookmarkedVacanciesQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>>
    {
    }

    public record BookmarkedJobVM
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
        
        // Structured Job Description
        public string? AboutThisJob { get; set; }
        public List<string>? Responsibilities { get; set; }
        public List<string>? Qualifications { get; set; }
        public JobType JobType { get; set; }
        public string? Location { get; set; }
        public DateTime BookmarkedDate { get; set; }
        
        // Always true for this list
        public bool IsBookmarked { get; set; } = true;
        public bool IsApplied { get; set; }
    }

    // Reuse helper if possible or duplicate for independence
    public class GetBookmarkedVacanciesQueryHandler : IRequestHandler<GetBookmarkedVacanciesQuery, BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public GetBookmarkedVacanciesQueryHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            this._context = context;
            this._userService = userService;
        }

        public async Task<BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>> Handle(GetBookmarkedVacanciesQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null)
                    throw new UnauthorizedAccessException();

                var query = _context.BookmarkedVacancies
                    .Where(b => b.UserId == user.Id)
                    .Include(b => b.Job)
                        .ThenInclude(j => j.CreatedBy)
                            .ThenInclude(u => u.Company)
                    .AsQueryable();

                var dbBookmarks = query
                    .Select(b => new 
                    {
                        b.Job,
                        b.BookmarkedDate,
                        CompanyName = b.Job.CreatedBy.Company.Name,
                        CompanyLogoUrl = b.Job.CreatedBy.Company.LogoUrl
                    });

                 // Raw items fetch
                 var totalCount = await dbBookmarks.CountAsync(cancellationToken);
                 
                 var rawItems = await dbBookmarks
                    .OrderByDescending(b => b.BookmarkedDate)
                    .Skip((request.PageNumber - 1) * request.PageSize)
                    .Take(request.PageSize)
                    .Select(b => new 
                    {
                        b.Job,
                        b.CompanyName,
                        b.CompanyLogoUrl,
                        b.BookmarkedDate
                    })
                    .ToListAsync(cancellationToken);

                 // Fetch candidate to check applications
                 var candidate = await _context.Candidates
                     .FirstOrDefaultAsync(c => c.UserId == user.Id, cancellationToken);

                 // Get applied job IDs for these bookmarks
                 var jobIds = rawItems.Select(r => r.Job.Id).ToList();
                 var appliedJobIds = new HashSet<Guid>();
                 
                 if (candidate != null && jobIds.Any())
                 {
                     var appliedIds = await _context.JobApplications
                         .Where(ja => ja.CandidateId == candidate.Id && jobIds.Contains(ja.JobId))
                         .Select(ja => ja.JobId)
                         .ToListAsync(cancellationToken);
                     appliedJobIds = new HashSet<Guid>(appliedIds);
                 }

                 var mappedItems = rawItems.Select(item => new BookmarkedJobVM
                 {
                    Id = item.Job.Id,
                    Title = item.Job.Title,
                    StartExperienceRange = item.Job.StartExperienceRange,
                    EndExperienceRange = item.Job.EndExperienceRange,
                    Email = item.Job.Email,
                    Director = item.Job.Director,
                    Department = item.Job.Department,
                    AdditionalInfo = item.Job.AdditionalInfo,
                    Price = item.Job.Price,
                    Status = item.Job.Status,
                    StatusChangedDate = item.Job.StatusChangedDate,
                    CreatedDate = item.Job.CreatedDate,
                    CompanyName = item.CompanyName,
                    CompanyLogoUrl = item.CompanyLogoUrl,
                    AboutThisJob = item.Job.AboutThisJob,
                    Responsibilities = TryDeserializeJsonArray(item.Job.Responsibilities),
                    Qualifications = TryDeserializeJsonArray(item.Job.Qualifications),
                    JobType = item.Job.JobType,
                    Location = item.Job.Location,
                    BookmarkedDate = item.BookmarkedDate,
                    IsBookmarked = true,
                    IsApplied = appliedJobIds.Contains(item.Job.Id)
                 }).ToList();

                var result = new BasePaginatedList<BookmarkedJobVM>(
                    mappedItems, 
                    totalCount, 
                    request.PageNumber, 
                    request.PageSize);
              
                return new BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>
                {
                    IsSuccess = true,
                    Data = result,
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }
        }

        private static List<string>? TryDeserializeJsonArray(string? json)
        {
            if (string.IsNullOrEmpty(json)) return null;
            var trimmed = json.Trim();
            if (!trimmed.StartsWith("[")) return new List<string> { json };
            try { return JsonSerializer.Deserialize<List<string>>(json); }
            catch { return new List<string> { json }; }
        }
    }
}
