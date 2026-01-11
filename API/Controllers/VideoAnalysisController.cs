using Application.VideoAnalysis.Commands;
using Application.VideoAnalysis.Queries;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

/// <summary>
/// Controller for video analysis frame processing
/// </summary>
[ApiExplorerSettings(GroupName = "Intelligence")]
[ApiController]
[Route("api/[controller]")]
public class VideoAnalysisController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<VideoAnalysisController> _logger;

    public VideoAnalysisController(
        IMediator mediator,
        ApplicationDbContext context,
        ILogger<VideoAnalysisController> logger)
    {
        _mediator = mediator;
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Upload a video frame for AI analysis
    /// </summary>
    /// <param name="interviewId">ID of the interview</param>
    /// <param name="file">Frame image file</param>
    /// <returns>Processing result</returns>
    [HttpPost("process-frame")]
    [AllowAnonymous]  // Allow candidates to upload frames
    public async Task<IActionResult> ProcessFrame([FromQuery] Guid interviewId, IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "No frame data received" });
        }

        try
        {
            // Read frame data
            using var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream);
            var frameData = memoryStream.ToArray();

            _logger.LogInformation("Received frame for interview {InterviewId}: {Size} bytes", 
                interviewId, frameData.Length);

            // Send command to MediatR
            // The ProcessFrameCommandHandler will analyze and publish FrameAnalyzedEvent
            // The event handler will broadcast via SignalR
            var result = await _mediator.Send(new ProcessFrameCommand
            {
                InterviewId = interviewId,
                FrameData = frameData,
                Timestamp = DateTime.UtcNow
            });

            if (result.Success)
            {
                return Ok(new 
                { 
                    message = result.Message
                });
            }

            return StatusCode(500, new 
            { 
                message = result.Message
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing frame for interview {InterviewId}", interviewId);
            return StatusCode(500, new { message = "Internal server error", error = ex.Message });
        }
    }

    /// <summary>
    /// Get analysis history for an interview
    /// </summary>
    /// <param name="interviewId">ID of the interview</param>
    /// <param name="limit">Maximum number of results (default: 50)</param>
    /// <returns>List of analysis results</returns>
    [HttpGet("interview/{interviewId}/history")]
    [Authorize(Roles = "HR,Admin")]  // Protect from unauthorized access
    public async Task<IActionResult> GetAnalysisHistory(Guid interviewId, [FromQuery] int limit = 50)
    {
        try
        {
            // Verify interview exists
            var interviewExists = await _context.Interviews.AnyAsync(i => i.Id == interviewId);
            if (!interviewExists)
            {
                return NotFound(new { message = $"Interview {interviewId} not found" });
            }

            // Get frame analysis history using new VideoAnalysis query
            var result = await _mediator.Send(new GetInterviewAnalysisQuery
            {
                InterviewId = interviewId,
                Limit = Math.Min(limit, 100) // Cap at 100
            });

            return Ok(new
            {
                interviewId,
                count = result.Count,
                analyses = result
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving analysis history for interview {InterviewId}", interviewId);
            return StatusCode(500, new { message = "Internal server error" });
        }
    }

    /// <summary>
    /// Get aggregated analytics for an interview
    /// </summary>
    /// <param name="interviewId">ID of the interview</param>
    /// <returns>Aggregated metrics</returns>
    [HttpGet("interview/{interviewId}/analytics")]
    [Authorize(Roles = "HR,Admin")]  // Protect from unauthorized access
    public async Task<IActionResult> GetAnalytics(Guid interviewId)
    {
        try
        {
            var analyses = await _context.InterviewFrameAnalyses
                .Where(a => a.InterviewId == interviewId)
                .ToListAsync();

            if (!analyses.Any())
            {
                return Ok(new
                {
                    interviewId,
                    message = "No analysis data available yet"
                });
            }

            // Calculate aggregates
            var analytics = new
            {
                interviewId,
                totalFrames = analyses.Count,
                faceDetectionRate = analyses.Count(a => a.FaceDetected) / (double)analyses.Count,
                averageAttentionScore = analyses.Average(a => a.AttentionScore),
                eyeContactRate = analyses.Count(a => a.EyeContact) / (double)analyses.Count,
                emotionDistribution = analyses
                    .GroupBy(a => a.Emotion)
                    .Select(g => new { emotion = g.Key, count = g.Count(), percentage = g.Count() / (double)analyses.Count })
                    .OrderByDescending(x => x.count)
                    .ToList(),
                headPoseDistribution = analyses
                    .GroupBy(a => a.HeadPose)
                    .Select(g => new { pose = g.Key, count = g.Count(), percentage = g.Count() / (double)analyses.Count })
                    .OrderByDescending(x => x.count)
                    .ToList(),
                averageConfidence = analyses.Average(a => a.Confidence),
                timeRange = new
                {
                    start = analyses.Min(a => a.Timestamp),
                    end = analyses.Max(a => a.Timestamp)
                }
            };

            return Ok(analytics);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calculating analytics for interview {InterviewId}", interviewId);
            return StatusCode(500, new { message = "Internal server error" });
        }
    }
}
