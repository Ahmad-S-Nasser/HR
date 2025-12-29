using DotNetBackend.Hubs;
using MediatR;
using Microsoft.AspNetCore.SignalR;

namespace DotNetBackend.Features.FrameProcessing;

/// <summary>
/// Handler for FrameAnalyzedEvent - broadcasts via SignalR
/// </summary>
public class FrameAnalyzedEventHandler : INotificationHandler<FrameAnalyzedEvent>
{
    private readonly IHubContext<AnalysisHub> _hubContext;
    private readonly ILogger<FrameAnalyzedEventHandler> _logger;

    public FrameAnalyzedEventHandler(
        IHubContext<AnalysisHub> hubContext,
        ILogger<FrameAnalyzedEventHandler> logger)
    {
        _hubContext = hubContext;
        _logger = logger;
    }

    public async Task Handle(FrameAnalyzedEvent notification, CancellationToken cancellationToken)
    {
        try
        {
            _logger.LogInformation("Broadcasting analysis result via SignalR: Emotion={Emotion}, Attention={AttentionScore}",
                notification.AnalysisResult.Emotion,
                notification.AnalysisResult.AttentionScore);

            // Broadcast to all connected interviewer clients
            await _hubContext.Clients.All.SendAsync(
                "ReceiveAnalysis",
                notification.AnalysisResult,
                cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error broadcasting analysis result via SignalR");
        }
    }
}
