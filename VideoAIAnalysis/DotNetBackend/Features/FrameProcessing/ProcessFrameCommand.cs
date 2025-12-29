using MediatR;

namespace DotNetBackend.Features.FrameProcessing;

/// <summary>
/// MediatR Command to process a video frame
/// </summary>
public class ProcessFrameCommand : IRequest<ProcessFrameResult>
{
    public byte[] FrameData { get; set; } = Array.Empty<byte>();
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Result of frame processing
/// </summary>
public class ProcessFrameResult
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
}
