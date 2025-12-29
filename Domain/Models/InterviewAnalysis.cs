using Domain.Models.Contractors;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Models;

/// <summary>
/// Stores AI analysis results from video interview frames
/// </summary>
public class InterviewAnalysis : ModelBase<Guid>
{
    /// <summary>
    /// Reference to the Interview this analysis belongs to
    /// </summary>
    [Required]
    public Guid InterviewId { get; set; }

    /// <summary>
    /// Navigation property to Interview
    /// </summary>
    [ForeignKey(nameof(InterviewId))]
    public virtual Interview? Interview { get; set; }

    /// <summary>
    /// Timestamp when frame was captured
    /// </summary>
    [Required]
    public DateTime Timestamp { get; set; }

    /// <summary>
    /// Whether a face was detected in the frame
    /// </summary>
    public bool FaceDetected { get; set; }

    /// <summary>
    /// Detected emotion (e.g., happy, sad, neutral, focused, etc.)
    /// </summary>
    [MaxLength(50)]
    public string? Emotion { get; set; }

    /// <summary>
    /// Attention score from 0.0 to 1.0
    /// </summary>
    [Range(0.0, 1.0)]
    public double AttentionScore { get; set; }

    /// <summary>
    /// Whether direct eye contact was maintained
    /// </summary>
    public bool EyeContact { get; set; }

    /// <summary>
    /// Head pose/orientation (e.g., center, left, right, up, down)
    /// </summary>
    [MaxLength(20)]
    public string? HeadPose { get; set; }

    /// <summary>
    /// AI model confidence score (0.0 to 1.0)
    /// </summary>
    [Range(0.0, 1.0)]
    public double Confidence { get; set; }

    /// <summary>
    /// Width of the analyzed frame in pixels
    /// </summary>
    public int FrameWidth { get; set; }

    /// <summary>
    /// Height of the analyzed frame in pixels
    /// </summary>
    public int FrameHeight { get; set; }
}
