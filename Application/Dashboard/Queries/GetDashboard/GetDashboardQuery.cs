using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Dashboard.Queries.GetDashboard
{
    public record GetDashboardQueryResult : BaseCommandResult
    {
        public GetDashboardVM Dashboard { get; set; } = new GetDashboardVM();
    }
    public record GetDashboardQuery : IRequest<GetDashboardQueryResult>
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = int.MaxValue;
    }

    public record TotalChartVM
    {
        public int VerGood { get; set; }
        public int Good { get; set; }
        public int Medium { get; set; }
        public int Low { get; set; }
    }
    public record TopCandidatesVM
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string JobTitle { get; set; }
        public string Score { get; set; }
        public string Status { get; set; }
    }
    public record JobTitleChartVM
    {
        public string JobTitle { get; set; }
        public double Percentage { get; set; }
        public int Count { get; set; }
    }

    public record VacancyStatsVM
    {
        public int Total { get; set; }
        public int Active { get; set; }
        public int Pending { get; set; }
    }

    public record CvStatsVM
    {
        public int NewToday { get; set; }
        public bool Monitoring { get; set; }
    }

    public record PendingActionVM
    {
        public string Type { get; set; }
        public int Count { get; set; }
        public string Label { get; set; }
    }

    public record GetDashboardVM
    {
        public List<TotalChartVM> Totals { get; set; } = new List<TotalChartVM>();
        public BasePaginatedList<TopCandidatesVM> TopCandidates { get; set; }
        public List<JobTitleChartVM> JobTitles { get; set; } = new List<JobTitleChartVM>();
        public VacancyStatsVM Vacancies { get; set; }
        public CvStatsVM Cvs { get; set; }
        public List<PendingActionVM> PendingActions { get; set; } = new List<PendingActionVM>();

    }

    public class GetDashboardQueryHandler : IRequestHandler<GetDashboardQuery, GetDashboardQueryResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public GetDashboardQueryHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            this._context = context;
            this._userService = userService;
        }
        public async Task<GetDashboardQueryResult> Handle(GetDashboardQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                var companyId = user?.CompanyId;

                // 1. Chart Data (Candidates Match Value)
                var candidatesQuery = _context.Candidates.AsQueryable();
                if (companyId.HasValue && companyId != Guid.Empty)
                {
                    candidatesQuery = candidatesQuery.Where(c => c.RankResult.Job.CreatedBy.CompanyId == companyId);
                }

                var chartData = await candidatesQuery
                    .Select(c => new
                    {
                        MatchValue = double.Parse(c.Match.Trim('%'))
                    })
                    .ToListAsync(cancellationToken);

                var result = new TotalChartVM
                {
                    VerGood = chartData.Count(x => x.MatchValue >= 90),
                    Good = chartData.Count(x => x.MatchValue >= 70 && x.MatchValue < 90),
                    Medium = chartData.Count(x => x.MatchValue >= 50 && x.MatchValue < 70),
                    Low = chartData.Count(x => x.MatchValue < 50)
                };

                // 2. Vacancies (Jobs)
                var jobsQuery = _context.Job.AsQueryable();
                if (companyId.HasValue && companyId != Guid.Empty)
                {
                    jobsQuery = jobsQuery.Where(j => j.CreatedBy.CompanyId == companyId);
                }

                var totalVacancies = await jobsQuery.CountAsync(cancellationToken);
                var activeVacancies = await jobsQuery.CountAsync(j => j.Status == JobStatus.Published, cancellationToken);
                var pendingVacancies = await jobsQuery.CountAsync(j => j.Status == JobStatus.Pending || j.Status == JobStatus.Created, cancellationToken);

                // 3. Candidates Counts
                var totalCandidates = await candidatesQuery.CountAsync(cancellationToken);
                var newCandidatesToday = await candidatesQuery
                    .Where(c => c.CreatedDate >= DateTime.UtcNow.Date)
                    .CountAsync(cancellationToken);

                // 4. Pending Actions
                var assessmentCandidatesQuery = _context.AssessmentCandidates.AsQueryable();
                if (companyId.HasValue && companyId != Guid.Empty)
                {
                    assessmentCandidatesQuery = assessmentCandidatesQuery.Where(a => a.Assessment.Job.CreatedBy.CompanyId == companyId);
                }

                var pendingAssessments = await assessmentCandidatesQuery
                    .CountAsync(a => a.Status == AssessmentCandidateStatus.Assigned || a.Status == AssessmentCandidateStatus.InProgress, cancellationToken);

                var interviewsQuery = _context.Interviews.AsQueryable();
                if (companyId.HasValue && companyId != Guid.Empty)
                {
                    interviewsQuery = interviewsQuery.Where(i => i.Job.CreatedBy.CompanyId == companyId);
                }

                var pendingInterviews = await interviewsQuery
                    .CountAsync(i => i.Status == InterviewStatus.Scheduled || i.Status == InterviewStatus.InProgress, cancellationToken);

                // 5. Top Candidates
                var dbTopCandidates = await candidatesQuery
                    .Include(c => c.CandidateCv)
                    .Include(c => c.TopCandidate)
                    .Where(c => c.TopCandidate != null)
                    .OrderByDescending(c => c.Match)
                    .Take(5)
                    .ToListAsync(cancellationToken);

                var topCandidatesVMs = dbTopCandidates.Select(c => new TopCandidatesVM
                {
                    Id = c.Id,
                    Name = c.Name,
                    JobTitle = c.CandidateCv?.JobTitle ?? "Unknown",
                    Score = c.Match,
                    Status = "Active"
                }).ToList();

                // 6. Job Titles Chart (from CVs)
                var cvsQuery = _context.CandidateCvs.AsQueryable();
                if (companyId.HasValue && companyId != Guid.Empty)
                {
                    cvsQuery = cvsQuery.Where(cv => cv.Candidate.RankResult.Job.CreatedBy.CompanyId == companyId);
                }

                var jobTitles = await cvsQuery
                    .GroupBy(cv => cv.JobTitle)
                    .Select(g => new JobTitleChartVM
                    {
                        JobTitle = g.Key,
                        Count = g.Count(),
                        Percentage = totalCandidates == 0
                            ? 0
                            : Math.Round((g.Count() * 100.0) / totalCandidates, 2)
                    })
                    .ToListAsync(cancellationToken);

                return new GetDashboardQueryResult
                {
                    IsSuccess = true,
                    Dashboard = new GetDashboardVM
                    {
                        Totals = new List<TotalChartVM> { result },
                        TopCandidates = new BasePaginatedList<TopCandidatesVM>(topCandidatesVMs, topCandidatesVMs.Count, 1, 5),
                        JobTitles = jobTitles,
                        Vacancies = new VacancyStatsVM
                        {
                            Total = totalVacancies,
                            Active = activeVacancies,
                            Pending = pendingVacancies
                        },
                        Cvs = new CvStatsVM
                        {
                            NewToday = newCandidatesToday,
                            Monitoring = true
                        },
                        PendingActions = new List<PendingActionVM>
                        {
                            new PendingActionVM { Type = "assessment", Count = pendingAssessments, Label = "Pending Assessments" },
                            new PendingActionVM { Type = "interview", Count = pendingInterviews, Label = "Pending Interviews" },
                            new PendingActionVM { Type = "email", Count = 0, Label = "Pending Emails" }
                        }
                    }
                };

            }
            catch (Exception ex)
            {
                return new GetDashboardQueryResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message },
                    ErrorCode = Domain.Common.ErrorCode.Error
                };
            }
        }
    }
}
