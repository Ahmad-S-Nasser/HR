namespace Application.ActivityLogs.Queries.GetActivityLogStats
{
    public class ActivityLogStatsDto
    {
        public int TotalLogs { get; set; }
        public int TodayLogs { get; set; }
        public int HighSeverityLogs { get; set; }
        public int UniqueUsers { get; set; }
    }
}
