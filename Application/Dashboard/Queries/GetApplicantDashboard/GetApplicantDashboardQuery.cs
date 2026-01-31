using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Domain.Identity;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace Application.Dashboard.Queries.GetApplicantDashboard
{
    public record GetApplicantDashboardQueryResult : BaseCommandResult
    {
        public ApplicantDashboardVM Dashboard { get; set; } = new ApplicantDashboardVM();
    }

    public record GetApplicantDashboardQuery : IRequest<GetApplicantDashboardQueryResult>
    {
    }

    public record ApplicantDashboardVM
    {
        public ProfileStatsVM Profile { get; set; } = new ProfileStatsVM();
        public ApplicationStatsVM Applications { get; set; } = new ApplicationStatsVM();
        public List<RecentApplicationVM> RecentApplications { get; set; } = new List<RecentApplicationVM>();
    }

    public record ProfileStatsVM
    {
        public int Completeness { get; set; }
        public string Name { get; set; }
        public string Title { get; set; }
        public int SkillsCount { get; set; }
        public int CertificatesCount { get; set; }
        public List<ProfileChecklistItemVM> Checklist { get; set; } = new List<ProfileChecklistItemVM>();
    }

    public record ProfileChecklistItemVM
    {
        public string Label { get; set; }
        public bool IsCompleted { get; set; }
        public string Severity { get; set; } // "success", "warning", "info"
    }

    public record ApplicationStatsVM
    {
        public int Total { get; set; }
        public int Pending { get; set; }
        public int InReview { get; set; }
        public int Interviews { get; set; }
    }

    public record RecentApplicationVM
    {
        public Guid Id { get; set; }
        public Guid JobId { get; set; }
        public string JobTitle { get; set; }
        public string Company { get; set; }
        public string Status { get; set; }
        public DateTime AppliedDate { get; set; }
        public string NextStep { get; set; }
    }

    public class GetApplicantDashboardQueryHandler : IRequestHandler<GetApplicantDashboardQuery, GetApplicantDashboardQueryResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContext;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetApplicantDashboardQueryHandler(ApplicationDbContext context, IHttpContextAccessor httpContext, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _httpContext = httpContext;
            _userManager = userManager;
        }

        public async Task<GetApplicantDashboardQueryResult> Handle(GetApplicantDashboardQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var userId = _httpContext.HttpContext.User.FindFirstValue(JwtRegisteredClaimNames.Jti) ??
                             _httpContext.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrEmpty(userId))
                {
                    return new GetApplicantDashboardQueryResult
                    {
                        IsSuccess = false,
                        Errors = { "User not authenticated" }
                    };
                }

                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    return new GetApplicantDashboardQueryResult
                    {
                        IsSuccess = false,
                        Errors = { "User not found" }
                    };
                }

                // Get Candidate Info
                var candidate = await _context.Candidates
                    .Include(c => c.CandidateCv)
                    .Include(c => c.Skills)
                    .Include(c => c.Certificates)
                    .FirstOrDefaultAsync(c => c.UserId == userId || c.Email == user.Email);

                // Get Applications
                var applications = await _context.JobApplications
                    .Include(a => a.Job)
                        .ThenInclude(j => j.CreatedBy)
                            .ThenInclude(u => u.Company)
                    .Where(a => a.CandidateId == (candidate != null ? candidate.Id : Guid.Empty) || a.Job.Email == user.Email) // Fallback to email if candidate link missing
                    .ToListAsync();

                // Get Interviews
                var interviews = await _context.Interviews
                    .Where(i => (candidate != null && i.CandidateId == candidate.Id))
                    .ToListAsync();

                // Calculate Stats
                var totalApps = applications.Count;
                var pendingApps = applications.Count(a => a.Status == JobApplicationStatus.Applied);
                var inReviewApps = applications.Count(a => a.Status == JobApplicationStatus.InReview || a.Status == JobApplicationStatus.Shortlisted);
                var interviewApps = applications.Count(a => a.Status == JobApplicationStatus.Interviewed) + interviews.Count(i => i.Status == InterviewStatus.Scheduled);

                // Calculate Completion
                int completeness = 0;
                var checklist = new List<ProfileChecklistItemVM>();

                // Basic Info (30%)
                bool hasBasic = !string.IsNullOrEmpty(user.Name) && !string.IsNullOrEmpty(user.Email) && !string.IsNullOrEmpty(user.PhoneNumber);
                if (hasBasic) completeness += 30;
                checklist.Add(new ProfileChecklistItemVM { Label = "Basic Information", IsCompleted = hasBasic, Severity = hasBasic ? "success" : "warning" });

                // CV / Experience (40%)
                bool hasExperience = candidate != null && candidate.CandidateCv != null;
                if (hasExperience) completeness += 40;
                checklist.Add(new ProfileChecklistItemVM { Label = "Work Experience & CV", IsCompleted = hasExperience, Severity = hasExperience ? "success" : "warning" });

                // Preferences (15%)
                bool hasPrefs = user.AssessmentsNotificationsEnabled || user.InterviewsNotificationsEnabled || user.EmailNotificationsEnabled;
                if (hasPrefs) completeness += 15;
                checklist.Add(new ProfileChecklistItemVM { Label = "Notification Settings", IsCompleted = hasPrefs, Severity = hasPrefs ? "success" : "info" });

                // Activity (15%)
                bool hasActivity = totalApps > 0;
                if (hasActivity) completeness += 15;
                checklist.Add(new ProfileChecklistItemVM { Label = "First Application", IsCompleted = hasActivity, Severity = hasActivity ? "success" : "info" });

                // Recent Applications
                var recentApps = applications
                    .OrderByDescending(a => a.AppliedDate)
                    .Take(5)
                    .Select(a => new RecentApplicationVM
                    {
                        Id = a.Id,
                        JobId = a.JobId,
                        JobTitle = a.Job.Title,
                        Company = a.Job.CreatedBy?.Company?.Name ?? "Confidential",
                        Status = a.Status.ToString(),
                        AppliedDate = a.AppliedDate,
                        NextStep = a.Status == JobApplicationStatus.Applied ? "Awaiting HR Review" :
                                   a.Status == JobApplicationStatus.InReview ? "Processing candidates" :
                                   a.Status == JobApplicationStatus.Shortlisted ? "Preparing for interview" :
                                   a.Status == JobApplicationStatus.Interviewed ? "Interview Scheduled" : "Application Update"
                    })
                    .ToList();

                return new GetApplicantDashboardQueryResult
                {
                    IsSuccess = true,
                    Dashboard = new ApplicantDashboardVM
                    {
                        Profile = new ProfileStatsVM
                        {
                            Completeness = completeness,
                            Name = user.Name,
                            Title = candidate?.CandidateCv?.JobTitle ?? "Candidate",
                            SkillsCount = candidate?.Skills?.Count ?? 0,
                            CertificatesCount = candidate?.Certificates?.Count ?? 0,
                            Checklist = checklist
                        },
                        Applications = new ApplicationStatsVM
                        {
                            Total = totalApps,
                            Pending = pendingApps,
                            InReview = inReviewApps,
                            Interviews = interviewApps
                        },
                        RecentApplications = recentApps
                    }
                };
            }
            catch (Exception ex)
            {
                return new GetApplicantDashboardQueryResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
