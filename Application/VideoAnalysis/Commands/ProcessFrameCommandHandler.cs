using Application.VideoAnalysis.Notifications;
using Application.VideoAnalysis.Services;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Application.VideoAnalysis.Commands;

/// <summary>
/// Handler for ProcessFrameCommand
/// </summary>
public class ProcessFrameCommandHandler : IRequestHandler<ProcessFrameCommand, ProcessFrameResult>
{
    private readonly IPythonAIService _pythonAIService;
    private readonly IPublisher _publisher;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ProcessFrameCommandHandler> _logger;

    public ProcessFrameCommandHandler(
        IPythonAIService pythonAIService,
        IPublisher publisher,
        ApplicationDbContext context,
        ILogger<ProcessFrameCommandHandler> logger)
    {
        _pythonAIService = pythonAIService;
        _publisher = publisher;
        _context = context;
        _logger = logger;
    }

    public async Task<ProcessFrameResult> Handle(ProcessFrameCommand request, CancellationToken cancellationToken)
    {
        try
        {
            _logger.LogInformation("Processing frame for interview {InterviewId} from {Timestamp}", 
                request.InterviewId, request.Timestamp);

            // Call Python AI service to analyze the frame
            var analysisResult = await _pythonAIService.AnalyzeFrameAsync(request.FrameData);

            if (analysisResult == null)
            {
                _logger.LogError("Python AI service returned null result for interview {InterviewId}", request.InterviewId);
                return new ProcessFrameResult
                {
                    Success = false,
                    Message = "AI analysis failed"
                };
            }

            // Set timestamp from command (when frame was captured)
            analysisResult.Timestamp = request.Timestamp;

            // Persist to database
            var frameAnalysis = new InterviewFrameAnalysis
            {
                InterviewId = request.InterviewId,
                FaceDetected = analysisResult.FaceDetected,
                Emotion = analysisResult.Emotion,
                AttentionScore = analysisResult.AttentionScore,
                EyeContact = analysisResult.EyeContact,
                HeadPose = analysisResult.HeadPose,
                Confidence = analysisResult.Confidence,
                FrameWidth = analysisResult.FrameWidth,
                FrameHeight = analysisResult.FrameHeight,
                Timestamp = request.Timestamp
            };

            _context.InterviewFrameAnalyses.Add(frameAnalysis);
            await _context.SaveChangesAsync(cancellationToken);

            // Publish event for broadcasting via SignalR
            await _publisher.Publish(new FrameAnalyzedEvent
            {
                AnalysisResult = analysisResult,
                InterviewId = request.InterviewId,
                Timestamp = request.Timestamp
            }, cancellationToken);

            return new ProcessFrameResult
            {
                Success = true,
                Message = "Frame processed successfully"
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing frame for interview {InterviewId}", request.InterviewId);
            return new ProcessFrameResult
            {
                Success = false,
                Message = $"Error: {ex.Message}"
            };
        }
    }
}
