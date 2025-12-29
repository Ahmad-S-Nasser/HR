using Domain.Common;
using Domain.Models.Contractors;

namespace Domain.Models;

/// <summary>
/// Represents real-time AI analysis of a video frame during an interview
/// </summary>
public class InterviewFrameAnalysis : ModelBase<Guid>
{
    public Guid InterviewId { get; set; }
    public Interview Interview { get; set; } = null!;

    public bool FaceDetected { get; set; }
    public string Emotion { get; set; } = string.Empty;
    public double AttentionScore { get; set; }
    public bool EyeContact { get; set; }
    public string HeadPose { get; set; } = string.Empty;
    public double Confidence { get; set; }
    
    public int FrameWidth { get; set; }
    public int FrameHeight { get; set; }
    
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
