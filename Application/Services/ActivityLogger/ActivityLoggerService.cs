using Application.Common.Interfaces;
using Application.Services.UserService;
using Domain.Common;
using Domain.Models;
using Infrastructure;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System;
using System.IdentityModel.Tokens.Jwt;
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
                                 ActivityLogSeverity severity = ActivityLogSeverity.Low, string? userId = null, string? entityId = null, string? entityType = null)
        {
            try
            {
                var contextUser = _httpContextAccessor.HttpContext?.User;
                
                // 1. Use provided userId
                // 2. Try JTI claim (common for our JWTs)
                // 3. Try NameIdentifier
                // 4. Try sub
                var resolvedUserId = userId 
                    ?? contextUser?.FindFirstValue(JwtRegisteredClaimNames.Jti)
                    ?? contextUser?.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? contextUser?.FindFirstValue("sub");

                var ipAddress = _httpContextAccessor.HttpContext?.Connection?.RemoteIpAddress?.ToString();

                // Attempt to resolve user from UserService if we still don't have a userId
                if (string.IsNullOrEmpty(resolvedUserId))
                {
                    try 
                    {
                        var currentUser = await _userService.GetCurrentUserAsync();
                        if (currentUser != null)
                        {
                            resolvedUserId = currentUser.Id;
                        }
                    }
                    catch 
                    {
                        // Fallback to claims if UserService fails
                    }
                }

                var log = new ActivityLog
                {
                    Action = action,
                    ActionType = actionType,
                    UserId = resolvedUserId,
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
