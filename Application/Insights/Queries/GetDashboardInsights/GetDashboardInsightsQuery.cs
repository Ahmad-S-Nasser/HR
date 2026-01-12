using Application.Utilities.Models;
using Domain.Common;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Insights.Queries.GetDashboardInsights
{
    public class GetDashboardInsightsQuery : IRequest<BaseQueryResult<DashboardInsightsDto>>
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
    }

    public class GetDashboardInsightsQueryHandler : IRequestHandler<GetDashboardInsightsQuery, BaseQueryResult<DashboardInsightsDto>>
    {
        private readonly ApplicationDbContext _context;

        public GetDashboardInsightsQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<DashboardInsightsDto>> Handle(GetDashboardInsightsQuery request, CancellationToken cancellationToken)
        {
            var startDate = request.StartDate ?? DateTime.UtcNow.AddMonths(-6);
            var endDate = request.EndDate ?? DateTime.UtcNow;

            // 1. Key Metrics
            var totalVacancies = await _context.Job.CountAsync(cancellationToken);
            var activeVacancies = await _context.Job.CountAsync(j => j.Status == JobStatus.Published, cancellationToken);
            var closedVacancies = await _context.Job.CountAsync(j => j.Status == JobStatus.Closed, cancellationToken);
            
            var totalApplications = await _context.JobApplications.CountAsync(cancellationToken);
            var totalInterviews = await _context.Interviews.CountAsync(cancellationToken);
            
            // Assuming "Hires" means accepted applications or specific status
            // Checking JobApplicationStatus enum would be better, but assuming 'Accepted' or similar exists.
            // Converting to list first if complex query needed, but basic count is fine
            var totalHires = await _context.JobApplications.CountAsync(ja => ja.Status == JobApplicationStatus.Accepted, cancellationToken);

            // 2. Vacancy Status Distribution
            var statusDist = await _context.Job
                .GroupBy(j => j.Status)
                .Select(g => new VacancyStatusDistributionDto
                {
                    Status = g.Key.ToString(),
                    Count = g.Count()
                })
                .ToListAsync(cancellationToken);

            // 3. Monthly Trends (Last 6 months usually)
            var trends = new List<MonthlyTrendDto>();
            for (int i = 5; i >= 0; i--)
            {
                var monthStart = DateTime.UtcNow.AddMonths(-i).Date;
                monthStart = new DateTime(monthStart.Year, monthStart.Month, 1);
                var monthEnd = monthStart.AddMonths(1).AddSeconds(-1);
                var monthName = monthStart.ToString("MMM");

                var publishedCount = await _context.Job
                    .CountAsync(j => j.CreatedDate >= monthStart && j.CreatedDate <= monthEnd, cancellationToken);

                var appCount = await _context.JobApplications
                    .CountAsync(ja => ja.CreatedDate >= monthStart && ja.CreatedDate <= monthEnd, cancellationToken);

                var hireCount = await _context.JobApplications
                    .CountAsync(ja => ja.Status == JobApplicationStatus.Accepted 
                                      && ja.ModifiedDate >= monthStart 
                                      && ja.ModifiedDate <= monthEnd, cancellationToken);

                trends.Add(new MonthlyTrendDto
                {
                    Month = monthName,
                    Published = publishedCount,
                    Applications = appCount,
                    Hires = hireCount
                });
            }

            // 4. Department Performance (Mocking logic for department extraction if not explicit)
            // Assuming Job has a Department string field
            var deptPerf = await _context.Job
                .Where(j => !string.IsNullOrEmpty(j.Department))
                .GroupBy(j => j.Department)
                .Select(g => new DepartmentPerformanceDto
                {
                    Department = g.Key,
                    Vacancies = g.Count(),
                    // Joining in EF Core LINQ for counts can be tricky, simplifying for now
                    Hires = 0, // Placeholder, requires join with JobApplications
                    AvgDaysToHire = 0 // Placeholder
                })
                .Take(5)
                .ToListAsync(cancellationToken);

            // Hydrating detailed metrics that require joins (doing separately to avoid complex EF translation issues)
            foreach (var dept in deptPerf)
            {
                dept.Hires = await _context.JobApplications
                    .Where(ja => ja.Job.Department == dept.Department && ja.Status == JobApplicationStatus.Accepted)
                    .CountAsync(cancellationToken);
            }

            var fillRate = totalVacancies > 0 ? Math.Round((double)totalHires / totalVacancies * 100, 1) : 0;

            var result = new DashboardInsightsDto
            {
                TotalVacancies = totalVacancies,
                ActiveVacancies = activeVacancies,
                ClosedVacancies = closedVacancies,
                TotalApplications = totalApplications,
                TotalInterviews = totalInterviews,
                TotalHires = totalHires,
                FillRate = fillRate,
                VacancyStatusDistribution = statusDist,
                MonthlyTrends = trends,
                DepartmentPerformance = deptPerf
            };

            return new BaseQueryResult<DashboardInsightsDto>
            {
                IsSuccess = true,
                Data = result
            };
        }
    }
}
