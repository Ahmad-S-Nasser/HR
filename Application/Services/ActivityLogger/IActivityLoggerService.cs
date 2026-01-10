using Domain.Common;
using System.Threading.Tasks;

namespace Application.Services.ActivityLogger
{
    public interface IActivityLoggerService
    {
        Task LogAsync(string action, ActivityLogActionType actionType, string details, 
                      ActivityLogSeverity severity = ActivityLogSeverity.Low, string? userId = null, string? entityId = null, string? entityType = null);
    }
}
