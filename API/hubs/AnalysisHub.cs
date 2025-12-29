using Application.VideoAnalysis.Notifications;
using Microsoft.AspNetCore.SignalR;

namespace API.hubs;

/// <summary>
/// SignalR Hub for broadcasting AI video analysis results to interviewer clients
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
        _logger.LogInformation("Interviewer client connected to Analysis Hub: {ConnectionId}", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation("Interviewer client disconnected from Analysis Hub: {ConnectionId}", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }
}
