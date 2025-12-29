using Application.VideoAnalysis.Models;
using MediatR;

namespace Application.VideoAnalysis.Notifications;

/// <summary>
/// MediatR Notification published when a frame has been analyzed
/// </summary>
public class FrameAnalyzedEvent : INotification
{
    public AIAnalysisResultDto AnalysisResult { get; set; } = null!;
    public Guid InterviewId { get; set; }
    public DateTime Timestamp { get; set; }
}
