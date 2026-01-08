using Application.Common.Interfaces;
using Application.Services.UserService;
using Domain.Common;
using Domain.Models;
using Infrastructure;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace Application.Services.ActivityLogger
{
    public class ActivityLoggerService : IActivityLoggerService
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly ILogger<ActivityLoggerService> _logger;
        private readonly IUserService _userService;

        public ActivityLoggerService(
            ApplicationDbContext context,
            IHttpContextAccessor httpContextAccessor,
            ILogger<ActivityLoggerService> logger,
            IUserService userService)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
            _logger = logger;
            _userService = userService;
        }

        public async Task LogAsync(string action, ActivityLogActionType actionType, string details, 
                                 ActivityLogSeverity severity = ActivityLogSeverity.Low, string? entityId = null, string? entityType = null)
        {
            try
            {
                var user = _httpContextAccessor.HttpContext?.User;
                var userId = user?.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? user?.FindFirst("sub")?.Value;
                var userName = user?.Identity?.Name;
                var ipAddress = _httpContextAccessor.HttpContext?.Connection?.RemoteIpAddress?.ToString();

                // If userName is null (common with JWT), try to fetch from UserService
                if (string.IsNullOrEmpty(userName) || userName == "System")
                {
                    try 
                    {
                        var currentUser = await _userService.GetCurrentUserAsync();
                        if (currentUser != null)
                        {
                            userName = !string.IsNullOrEmpty(currentUser.Name) ? $"{currentUser.Name}" : currentUser.UserName;
                            userId ??= currentUser.Id; // Fallback if userId was also missing
                        }
                    }
                    catch 
                    {
                         // Provide fallback so we don't crash
                    }
                }

                userName ??= "System";

                var log = new ActivityLog
                {
                    Action = action,
                    ActionType = actionType,
                    UserId = userId,
                    UserName = userName,
                    Details = details,
                    IpAddress = ipAddress,
                    Severity = severity,
                    Timestamp = DateTime.UtcNow,
                    EntityId = entityId,
                    EntityType = entityType
                };

                _context.ActivityLogs.Add(log);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                // We don't want activity logging to break the application flow
                _logger.LogError(ex, "Failed to create activity log");
            }
        }
    }
}
