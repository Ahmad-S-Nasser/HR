using MediatR;
using Microsoft.EntityFrameworkCore;
using Domain.Models;
using Infrastructure;
using Application.Utilities.Models;
using System.ComponentModel.DataAnnotations;

namespace Application.Configurations.Commands.UpdateSystemSettings
{
    public record UpdateSystemSettingsCommand : IRequest<BaseCommandResult>
    {
        public Guid? Id { get; set; }
        
        // Appearance
        public string? PrimaryColor { get; set; }
        public string? SecondaryColor { get; set; }
        public string? LogoUrl { get; set; }
        public string? CompanyName { get; set; }

        // Notifications
        public bool? EmailNotificationsEnabled { get; set; }
        public bool? SmsNotificationsEnabled { get; set; }
        public bool? InAppNotificationsEnabled { get; set; }

        // Reports & Analytics
        public bool? WeeklyReportsEnabled { get; set; }
        public bool? ApplicationAlertsEnabled { get; set; }
        public bool? SystemUpdatesEnabled { get; set; }

        // Recruitment Settings
        public bool? AutoPublishVacancies { get; set; }
        public int? DefaultVacancyDuration { get; set; }
        public int? MaxApplicationsPerJob { get; set; }
        public bool? RequireAssessment { get; set; }
        public bool? AllowRemoteWork { get; set; }
        public bool? AutoArchiveExpired { get; set; }

        // Privacy & Security
        public int? DataRetentionPeriod { get; set; }
        public bool? AnonymizeData { get; set; }
        public bool? ShareAnalytics { get; set; }
        public bool? AllowDataExport { get; set; }
        public bool? GdprCompliance { get; set; }
        public bool? AuditLogging { get; set; }
    }

    public class UpdateSystemSettingsHandler : IRequestHandler<UpdateSystemSettingsCommand, BaseCommandResult>
    {
        private readonly ApplicationDbContext _context;

        public UpdateSystemSettingsHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseCommandResult> Handle(UpdateSystemSettingsCommand request, CancellationToken cancellationToken)
        {
            var settings = await _context.SystemSettings.FirstOrDefaultAsync(cancellationToken);

            if (settings == null)
            {
                settings = new SystemSetting();
                _context.SystemSettings.Add(settings);
            }

            // Map values
            if (request.PrimaryColor != null) settings.PrimaryColor = request.PrimaryColor;
            if (request.SecondaryColor != null) settings.SecondaryColor = request.SecondaryColor;
            if (request.LogoUrl != null) settings.LogoUrl = request.LogoUrl;
            if (request.CompanyName != null) settings.CompanyName = request.CompanyName;

            if (request.EmailNotificationsEnabled.HasValue) settings.EmailNotificationsEnabled = request.EmailNotificationsEnabled.Value;
            if (request.SmsNotificationsEnabled.HasValue) settings.SmsNotificationsEnabled = request.SmsNotificationsEnabled.Value;
            if (request.InAppNotificationsEnabled.HasValue) settings.InAppNotificationsEnabled = request.InAppNotificationsEnabled.Value;

            if (request.WeeklyReportsEnabled.HasValue) settings.WeeklyReportsEnabled = request.WeeklyReportsEnabled.Value;
            if (request.ApplicationAlertsEnabled.HasValue) settings.ApplicationAlertsEnabled = request.ApplicationAlertsEnabled.Value;
            if (request.SystemUpdatesEnabled.HasValue) settings.SystemUpdatesEnabled = request.SystemUpdatesEnabled.Value;

            if (request.AutoPublishVacancies.HasValue) settings.AutoPublishVacancies = request.AutoPublishVacancies.Value;
            if (request.DefaultVacancyDuration.HasValue) settings.DefaultVacancyDuration = request.DefaultVacancyDuration.Value;
            if (request.MaxApplicationsPerJob.HasValue) settings.MaxApplicationsPerJob = request.MaxApplicationsPerJob.Value;
            if (request.RequireAssessment.HasValue) settings.RequireAssessment = request.RequireAssessment.Value;
            if (request.AllowRemoteWork.HasValue) settings.AllowRemoteWork = request.AllowRemoteWork.Value;
            if (request.AutoArchiveExpired.HasValue) settings.AutoArchiveExpired = request.AutoArchiveExpired.Value;

            if (request.DataRetentionPeriod.HasValue) settings.DataRetentionPeriod = request.DataRetentionPeriod.Value;
            if (request.AnonymizeData.HasValue) settings.AnonymizeData = request.AnonymizeData.Value;
            if (request.ShareAnalytics.HasValue) settings.ShareAnalytics = request.ShareAnalytics.Value;
            if (request.AllowDataExport.HasValue) settings.AllowDataExport = request.AllowDataExport.Value;
            if (request.GdprCompliance.HasValue) settings.GdprCompliance = request.GdprCompliance.Value;
            if (request.AuditLogging.HasValue) settings.AuditLogging = request.AuditLogging.Value;

            await _context.SaveChangesAsync(cancellationToken);

            return new BaseCommandResult { IsSuccess = true };
        }
    }
}
