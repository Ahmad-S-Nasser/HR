using System;
using System.Collections.Generic;

namespace Application.Insights.Queries.GetDashboardInsights
{
    public class DashboardInsightsDto
    {
        public int TotalVacancies { get; set; }
        public int ActiveVacancies { get; set; }
        public int ClosedVacancies { get; set; }
        public int TotalApplications { get; set; }
        public int TotalInterviews { get; set; }
        public int TotalHires { get; set; }
        public double FillRate { get; set; }
        
        public List<MonthlyTrendDto> MonthlyTrends { get; set; } = new();
        public List<VacancyStatusDistributionDto> VacancyStatusDistribution { get; set; } = new();
        public List<DepartmentPerformanceDto> DepartmentPerformance { get; set; } = new();
    }

    public class MonthlyTrendDto
    {
        public string Month { get; set; }
        public int Published { get; set; }
        public int Applications { get; set; }
        public int Hires { get; set; }
    }

    public class VacancyStatusDistributionDto
    {
        public string Status { get; set; }
        public int Count { get; set; }
    }

    public class DepartmentPerformanceDto
    {
        public string Department { get; set; }
        public int Vacancies { get; set; }
        public int Hires { get; set; }
        public double AvgDaysToHire { get; set; }
    }
}
