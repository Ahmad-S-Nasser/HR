using Domain.Common;
using Domain.Models.Contractors;
using System;
using System.ComponentModel.DataAnnotations;

namespace Domain.Models
{
    public class ActivityLog : ModelBase<Guid>
    {
        public string Action { get; set; } = string.Empty;
        public ActivityLogActionType ActionType { get; set; }
        public string? UserId { get; set; }
        public string? UserName { get; set; }
        public string? Details { get; set; }
        public string? IpAddress { get; set; }
        public ActivityLogSeverity Severity { get; set; } = ActivityLogSeverity.Low;
        public DateTime Timestamp { get; set; }
        public string? EntityId { get; set; }
        public string? EntityType { get; set; }
    }
}
