using Domain.Common;
using System;

namespace Application.Notifications
{
    public class NotificationDto
    {
        public Guid Id { get; set; }
        public NotificationType Type { get; set; }
        public string Title { get; set; }
        public string Message { get; set; }
        public DateTime Timestamp { get; set; }
        public bool IsRead { get; set; }
        public NotificationPriority Priority { get; set; }
        public string? ActionUrl { get; set; }
    }
}
