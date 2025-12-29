using DotNetBackend.Services;
using MediatR;

namespace DotNetBackend.Features.FrameProcessing;

/// <summary>
/// Handler for ProcessFrameCommand
/// </summary>
public class ProcessFrameCommandHandler : IRequestHandler<ProcessFrameCommand, ProcessFrameResult>
{
    private readonly PythonAIService _pythonAIService;
    private readonly IPublisher _publisher;
    private readonly ILogger<ProcessFrameCommandHandler> _logger;

    public ProcessFrameCommandHandler(
        PythonAIService pythonAIService,
        IPublisher publisher,
        ILogger<ProcessFrameCommandHandler> logger)
    {
        _pythonAIService = pythonAIService;
        _publisher = publisher;
        _logger = logger;
    }

    public async Task<ProcessFrameResult> Handle(ProcessFrameCommand request, CancellationToken cancellationToken)
    {
        try
        {
            _logger.LogInformation("Processing frame from {Timestamp}", request.Timestamp);

            // Send frame to Python AI server for analysis
            var analysisResult = await _pythonAIService.AnalyzeFrameAsync(request.FrameData);

            if (analysisResult == null)
            {
                _logger.LogWarning("No analysis result received from Python AI server");
                return new ProcessFrameResult
                {
                    Success = false,
                    Message = "No analysis result received"
                };
            }

            // Publish event for broadcasting via SignalR
            await _publisher.Publish(new FrameAnalyzedEvent
            {
                AnalysisResult = analysisResult,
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
            _logger.LogError(ex, "Error processing frame");
            return new ProcessFrameResult
            {
                Success = false,
                Message = $"Error: {ex.Message}"
            };
        }
    }
}
