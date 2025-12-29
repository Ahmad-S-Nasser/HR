using Application.Interviews.Models;

namespace Application.Services.VideoAnalysis;

/// <summary>
/// Service interface for video frame AI analysis
/// </summary>
public interface IVideoAnalysisService
{
    /// <summary>
    /// Analyzes a video frame and returns AI results
    /// </summary>
    /// <param name="frameData">Frame bytes (JPEG/PNG)</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>AI analysis result</returns>
    Task<AIAnalysisResult?> AnalyzeFrameAsync(byte[] frameData, CancellationToken cancellationToken = default);
}
