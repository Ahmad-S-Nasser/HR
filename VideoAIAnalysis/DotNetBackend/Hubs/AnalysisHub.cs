using Microsoft.AspNetCore.SignalR;

namespace DotNetBackend.Hubs;

/// <summary>
/// SignalR Hub for broadcasting AI analysis results to interviewer clients
/// </summary>
public class AnalysisHub : Hub
{
    private readonly ILogger<AnalysisHub> _logger;

    public AnalysisHub(ILogger<AnalysisHub> logger)
    {
        _logger = logger;
    }

    public override async Task OnConnectedAsync()
    {
        _logger.LogInformation("Client connected: {ConnectionId}", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }
}
