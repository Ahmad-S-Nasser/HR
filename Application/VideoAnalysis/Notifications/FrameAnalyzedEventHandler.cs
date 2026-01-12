using Application.Services.SignalR;
using Application.VideoAnalysis.Models;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Application.VideoAnalysis.Notifications;

/// <summary>
/// Handler for FrameAnalyzedEvent - broadcasts via SignalR
/// </summary>
public class FrameAnalyzedEventHandler : INotificationHandler<FrameAnalyzedEvent>
{
    private readonly ISignalRBroadcastService _signalRService;
    private readonly ILogger<FrameAnalyzedEventHandler> _logger;

    public FrameAnalyzedEventHandler(
        ISignalRBroadcastService signalRService,
        ILogger<FrameAnalyzedEventHandler> logger)
    {
        _signalRService = signalRService;
        _logger = logger;
    }

    public async Task Handle(FrameAnalyzedEvent notification, CancellationToken cancellationToken)
    {
        try
        {
            _logger.LogInformation("Broadcasting analysis result via SignalR for interview {InterviewId}: Emotion={Emotion}, Attention={AttentionScore}",
                notification.InterviewId,
                notification.AnalysisResult.Emotion,
                notification.AnalysisResult.AttentionScore);

            // Broadcast to all connected clients on the analysis hub
            await _signalRService.BroadcastToGroupAsync(
                "AnalysisHub",
                "AnalysisHub", // groupName is also "AnalysisHub" in previous version? Wait, previous code used "AnalysisHub" as groupName?
                "ReceiveAnalytics",
                notification.AnalysisResult,
                cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error broadcasting analysis result via SignalR for interview {InterviewId}", 
                notification.InterviewId);
        }
    }
}
