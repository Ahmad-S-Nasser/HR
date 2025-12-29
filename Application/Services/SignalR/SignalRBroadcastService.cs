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

    public async Task BroadcastToGroupAsync(string groupName, string methodName, object data, CancellationToken cancellationToken = default)
    {
        try
        {
            _logger.LogDebug("Broadcasting {MethodName} to all clients", methodName);
            
            // Dynamically resolve hub context for AnalysisHub to avoid circular dependency
            var hubContextType = typeof(IHubContext<>).MakeGenericType(Type.GetType("API.hubs.AnalysisHub, API")!);
            var hubContext = _serviceProvider.GetRequiredService(hubContextType) as dynamic;
            
            // Broadcast to ALL clients (simple approach)
            await hubContext.Clients.All.SendAsync(methodName, data, cancellationToken);
            
            _logger.LogInformation("Successfully broadcast {MethodName}", methodName);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error broadcasting {MethodName}", methodName);
            // Don't throw - broadcasting failures shouldn't break the flow
        }
    }
}
