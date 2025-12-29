using Application.VideoAnalysis.Models;

namespace Application.VideoAnalysis.Services;

/// <summary>
/// Service interface for communicating with Python AI Server
/// </summary>
public interface IPythonAIService
{
    /// <summary>
    /// Send frame to Python AI server for analysis
    /// </summary>
    /// <param name="frameData">Frame bytes (JPEG/PNG)</param>
    /// <returns>AI analysis result</returns>
    Task<AIAnalysisResultDto?> AnalyzeFrameAsync(byte[] frameData);
}
