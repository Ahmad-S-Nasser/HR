using Application.Interviews.Models;
using MediatR;

namespace Application.Interviews.Notifications.FrameAnalyzed;

/// <summary>
/// MediatR Notification published when a frame has been analyzed
/// </summary>
public record FrameAnalyzedNotification : INotification
{
    /// <summary>
    /// ID of the interview
    /// </summary>
    public Guid InterviewId { get; set; }

    /// <summary>
    /// AI analysis results
    /// </summary>
    public AIAnalysisResult AnalysisResult { get; set; } = null!;
}
