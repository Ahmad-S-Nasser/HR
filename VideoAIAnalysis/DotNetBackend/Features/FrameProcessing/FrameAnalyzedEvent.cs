using DotNetBackend.Models;
using MediatR;

namespace DotNetBackend.Features.FrameProcessing;

/// <summary>
/// MediatR Notification published when a frame has been analyzed
/// </summary>
public class FrameAnalyzedEvent : INotification
{
    public AIAnalysisResult AnalysisResult { get; set; } = null!;
    public DateTime Timestamp { get; set; }
}
