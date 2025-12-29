using Application.Utilities.Models;
using MediatR;

namespace Application.Interviews.Commands.ProcessFrame;

/// <summary>
/// Command result for ProcessFrameCommand
/// </summary>
public record ProcessFrameCommandResult : BaseCommandResult
{
    public Guid? AnalysisId { get; set; }
}

/// <summary>
/// MediatR Command to process a video frame
/// </summary>
public record ProcessFrameCommand : IRequest<ProcessFrameCommandResult>
{
    /// <summary>
    /// ID of the interview this frame belongs to
    /// </summary>
    public Guid InterviewId { get; set; }

    /// <summary>
    /// Frame image data (JPEG/PNG bytes)
    /// </summary>
    public byte[] FrameData { get; set; } = Array.Empty<byte>();

    /// <summary>
    /// Timestamp when frame was captured
    /// </summary>
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
