namespace Application.Interviews.Models;

/// <summary>
/// DTO representing AI analysis results from Python server
/// </summary>
public class AIAnalysisResult
{
    public bool FaceDetected { get; set; }
    public string Emotion { get; set; } = string.Empty;
    public double AttentionScore { get; set; }
    public bool EyeContact { get; set; }
    public string HeadPose { get; set; } = string.Empty;
    public int FrameWidth { get; set; }
    public int FrameHeight { get; set; }
    public double Confidence { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
