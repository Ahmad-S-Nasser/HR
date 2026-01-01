using Domain.Common;
using Domain.Models.Contractors;

namespace Domain.Models;

public class SystemSetting : ModelBase<Guid>
{
    // Appearance
    public string PrimaryColor { get; set; } = "#3b82f6";
    public string SecondaryColor { get; set; } = "#1e293b";
    public string LogoUrl { get; set; } = "";
    public string CompanyName { get; set; } = "HyrMe AI";

    // Notifications (Global Defaults)
    public bool EmailNotificationsEnabled { get; set; } = true;
    public bool SmsNotificationsEnabled { get; set; } = false;
    public bool InAppNotificationsEnabled { get; set; } = true;

    // Reports & Analytics
    public bool WeeklyReportsEnabled { get; set; } = true;
    public bool ApplicationAlertsEnabled { get; set; } = true;
    public bool SystemUpdatesEnabled { get; set; } = true;

    // Recruitment Settings
    public bool AutoPublishVacancies { get; set; } = false;
    public int DefaultVacancyDuration { get; set; } = 30; // days
    public int MaxApplicationsPerJob { get; set; } = 500;
    public bool RequireAssessment { get; set; } = true;
    public bool AllowRemoteWork { get; set; } = true;
    public bool AutoArchiveExpired { get; set; } = true;

    // Privacy & Security
    public int DataRetentionPeriod { get; set; } = 24; // months
    public bool AnonymizeData { get; set; } = false;
    public bool ShareAnalytics { get; set; } = false;
    public bool AllowDataExport { get; set; } = true;
    public bool GdprCompliance { get; set; } = true;
    public bool AuditLogging { get; set; } = true;
}
