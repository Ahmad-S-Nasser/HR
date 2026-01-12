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

        public GetDashboardQueryHandler(ApplicationDbContext context)
        {
            this._context = context;
        }
        public async Task<GetDashboardQueryResult> Handle(GetDashboardQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var chartData = await _context.Candidates
                    .Select(c => new
                    {
                        MatchValue = double.Parse(c.Match.Trim('%'))
                    })
                    .ToListAsync();

                var result = new TotalChartVM
                {
                    VerGood = chartData.Count(x => x.MatchValue >= 90),
                    Good = chartData.Count(x => x.MatchValue >= 70 && x.MatchValue < 90),
                    Medium = chartData.Count(x => x.MatchValue >= 50 && x.MatchValue < 70),
                    Low = chartData.Count(x => x.MatchValue < 50)
                };

                var totalVacancies = await _context.Job.CountAsync();
                var activeVacancies = await _context.Job.CountAsync(j => j.Status == JobStatus.Published);
                var pendingVacancies = await _context.Job.CountAsync(j => j.Status == JobStatus.Pending || j.Status == JobStatus.Created);

                var totalCandidates = await _context.Candidates.CountAsync();
                var newCandidatesToday = await _context.Candidates
                    .Where(c => c.CreatedDate >= DateTime.UtcNow.Date)
                    .CountAsync();

                var pendingAssessments = await _context.AssessmentCandidates
                    .CountAsync(a => a.Status == AssessmentCandidateStatus.Assigned || a.Status == AssessmentCandidateStatus.InProgress);

                var pendingInterviews = await _context.Interviews
                    .CountAsync(i => i.Status == InterviewStatus.Scheduled || i.Status == InterviewStatus.InProgress);

                var dbTopCandidates = await _context.Candidates
                    .Include(c => c.CandidateCv)
                    .Include(c => c.TopCandidate)
                    .Where(c => c.TopCandidate != null)
                    .OrderByDescending(c => c.Match)
                    .Take(5)
                    .ToListAsync();

                var topCandidatesVMs = dbTopCandidates.Select(c => new TopCandidatesVM
                {
                    Id = c.Id,
                    Name = c.Name,
                    JobTitle = c.CandidateCv?.JobTitle ?? "Unknown",
                    Score = c.Match,
                    Status = "Active"
                }).ToList();

                var jobTitles = await _context.CandidateCvs
                    .GroupBy(cv => cv.JobTitle)
                    .Select(g => new JobTitleChartVM
                    {
                        JobTitle = g.Key,
                        Count = g.Count(),
                        Percentage = totalCandidates == 0
                            ? 0
                            : Math.Round((g.Count() * 100.0) / totalCandidates, 2)
                    })
                    .ToListAsync();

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
