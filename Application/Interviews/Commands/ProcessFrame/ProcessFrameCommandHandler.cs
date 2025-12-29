using Application.Interviews.Notifications.FrameAnalyzed;
using Application.Services.VideoAnalysis;
using Domain.Common;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Application.Interviews.Commands.ProcessFrame;

/// <summary>
/// Handler for ProcessFrameCommand - processes video frames through AI analysis
/// </summary>
public class ProcessFrameCommandHandler : IRequestHandler<ProcessFrameCommand, ProcessFrameCommandResult>
{
    private readonly ApplicationDbContext _context;
    private readonly IVideoAnalysisService _videoAnalysisService;
    private readonly IPublisher _publisher;
    private readonly ILogger<ProcessFrameCommandHandler> _logger;

    public ProcessFrameCommandHandler(
        ApplicationDbContext context,
        IVideoAnalysisService videoAnalysisService,
        IPublisher publisher,
        ILogger<ProcessFrameCommandHandler> logger)
    {
        _context = context;
        _videoAnalysisService = videoAnalysisService;
        _publisher = publisher;
        _logger = logger;
    }

    public async Task<ProcessFrameCommandResult> Handle(ProcessFrameCommand request, CancellationToken cancellationToken)
    {
        try
        {
            // Validate interview exists
            var interview = await _context.Interviews
                .FirstOrDefaultAsync(i => i.Id == request.InterviewId, cancellationToken);

            if (interview == null)
            {
                _logger.LogWarning("Interview not found: {InterviewId}", request.InterviewId);
                return new ProcessFrameCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = ErrorCode.NotFound,
                    Errors = { $"Interview with ID {request.InterviewId} not found" }
                };
            }

            // Validate frame data
            if (request.FrameData == null || request.FrameData.Length == 0)
            {
                _logger.LogWarning("Empty frame data received for interview {InterviewId}", request.InterviewId);
                return new ProcessFrameCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = ErrorCode.FieldRequired,
                    Errors = { "Frame data is required" }
                };
            }

            _logger.LogInformation("Processing frame for interview {InterviewId}, size: {Size} bytes", 
                request.InterviewId, request.FrameData.Length);

            // Call AI analysis service
            var analysisResult = await _videoAnalysisService.AnalyzeFrameAsync(request.FrameData, cancellationToken);

            if (analysisResult == null)
            {
                _logger.LogWarning("No analysis result received from AI service for interview {InterviewId}", 
                    request.InterviewId);
                return new ProcessFrameCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = ErrorCode.Error,
                    Errors = { "AI analysis service returned no result" }
                };
            }

            // Save analysis to database
            var interviewAnalysis = new InterviewAnalysis
            {
                InterviewId = request.InterviewId,
                Timestamp = request.Timestamp,
                FaceDetected = analysisResult.FaceDetected,
                Emotion = analysisResult.Emotion,
                AttentionScore = analysisResult.AttentionScore,
                EyeContact = analysisResult.EyeContact,
                HeadPose = analysisResult.HeadPose,
                Confidence = analysisResult.Confidence,
                FrameWidth = analysisResult.FrameWidth,
                FrameHeight = analysisResult.FrameHeight
            };

            await _context.InterviewAnalyses.AddAsync(interviewAnalysis, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);

            _logger.LogInformation("Saved analysis {AnalysisId} for interview {InterviewId}: Face={FaceDetected}, Emotion={Emotion}, Attention={AttentionScore}", 
                interviewAnalysis.Id, request.InterviewId, analysisResult.FaceDetected, 
                analysisResult.Emotion, analysisResult.AttentionScore);

            // Publish notification for SignalR broadcasting
            await _publisher.Publish(new FrameAnalyzedNotification
            {
                InterviewId = request.InterviewId,
                AnalysisResult = analysisResult
            }, cancellationToken);

            return new ProcessFrameCommandResult
            {
                IsSuccess = true,
                AnalysisId = interviewAnalysis.Id
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing frame for interview {InterviewId}", request.InterviewId);
            return new ProcessFrameCommandResult
            {
                IsSuccess = false,
                ErrorCode = ErrorCode.Error,
                Errors = { $"Error processing frame: {ex.Message}" }
            };
        }
    }
}
