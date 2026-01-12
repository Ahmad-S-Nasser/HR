using Application.Services.SignalR;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Application.Interviews.Notifications.FrameAnalyzed;

/// <summary>
/// Handler for FrameAnalyzedNotification - broadcasts analysis via SignalR
/// Uses ISignalRBroadcastService to maintain clean architecture (Application → Interface, Infrastructure → Implementation)
/// </summary>
public class FrameAnalyzedNotificationHandler : INotificationHandler<FrameAnalyzedNotification>
{
    private readonly ISignalRBroadcastService _signalRService;
    private readonly ILogger<FrameAnalyzedNotificationHandler> _logger;

    public FrameAnalyzedNotificationHandler(
        ISignalRBroadcastService signalRService,
        ILogger<FrameAnalyzedNotificationHandler> logger)
    {
        _signalRService = signalRService;
        _logger = logger;
    }

    public async Task Handle(FrameAnalyzedNotification notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Frame analyzed for interview {InterviewId}: Face={FaceDetected}, Emotion={Emotion}, Attention={AttentionScore}",
            notification.InterviewId,
            notification.AnalysisResult.FaceDetected,
            notification.AnalysisResult.Emotion,
            notification.AnalysisResult.AttentionScore);

        // Broadcast to interview-specific SignalR room
        var roomName = $"Interview_{notification.InterviewId}";
        
        await _signalRService.BroadcastToGroupAsync(
            "InterviewAnalyticsHub",
            roomName,
            "ReceiveAnalytics",
            notification.AnalysisResult,
            cancellationToken);
    }
}
