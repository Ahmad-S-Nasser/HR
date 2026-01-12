using Domain.Common;
using Domain.Identity;
using Domain.Models.Contractors;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Models
{
    public class Notification : ModelBase<Guid>
    {
        public string UserId { get; set; }
        
        [ForeignKey("UserId")]
        public virtual ApplicationUser User { get; set; }
        
        public NotificationType Type { get; set; }
        public string Title { get; set; }
        public string Message { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; } = false;
        public NotificationPriority Priority { get; set; } = NotificationPriority.Medium;
        public string? ActionUrl { get; set; }
    }
}
