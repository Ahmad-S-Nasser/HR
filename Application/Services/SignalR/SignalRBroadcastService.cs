using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Application.Services.SignalR;

/// <summary>
/// Implementation of SignalR broadcasting service
/// Uses dynamic hub resolution to avoid circular dependencies with API layer
/// </summary>
public class SignalRBroadcastService : ISignalRBroadcastService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<SignalRBroadcastService> _logger;

    public SignalRBroadcastService(
        IServiceProvider serviceProvider,
        ILogger<SignalRBroadcastService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    public async Task BroadcastToGroupAsync(string hubName, string groupName, string methodName, object data, CancellationToken cancellationToken = default)
    {
        try
        {
            var hubContext = GetHubContext(hubName);
            if (hubContext != null)
            {
                await hubContext.Clients.Group(groupName).SendAsync(methodName, data, cancellationToken);
                _logger.LogInformation("Successfully broadcast {MethodName} to group {GroupName} via {HubName}", methodName, groupName, hubName);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error broadcasting {MethodName} to group {GroupName} via {HubName}", methodName, groupName, hubName);
        }
    }

    public async Task BroadcastToUserAsync(string hubName, string userId, string methodName, object data, CancellationToken cancellationToken = default)
    {
        try
        {
            var hubContext = GetHubContext(hubName);
            if (hubContext != null)
            {
                await hubContext.Clients.User(userId).SendAsync(methodName, data, cancellationToken);
                _logger.LogInformation("Successfully broadcast {MethodName} to user {UserId} via {HubName}", methodName, userId, hubName);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error broadcasting {MethodName} to user {UserId} via {HubName}", methodName, userId, hubName);
        }
    }

    private dynamic? GetHubContext(string hubName)
    {
        string? typeName = hubName switch
        {
            "AnalysisHub" => "API.hubs.AnalysisHub, API",
            "InterviewAnalyticsHub" => "API.Hubs.InterviewAnalyticsHub, API",
            "NotificationHub" => "API.Hubs.NotificationHub, API",
            "VideoStreamHub" => "API.Hubs.VideoStreamHub, API",
            _ => null
        };

        if (typeName == null)
        {
            _logger.LogWarning("Hub {HubName} not found in dynamic resolution map", hubName);
            return null;
        }

        var hubType = Type.GetType(typeName);
        if (hubType == null)
        {
            _logger.LogError("Could not resolve type for hub {HubName}: {TypeName}", hubName, typeName);
            return null;
        }

        var hubContextType = typeof(IHubContext<>).MakeGenericType(hubType);
        return _serviceProvider.GetRequiredService(hubContextType) as dynamic;
    }
}
