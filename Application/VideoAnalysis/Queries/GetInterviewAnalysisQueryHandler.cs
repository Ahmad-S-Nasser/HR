using Application.VideoAnalysis.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.VideoAnalysis.Queries;

/// <summary>
/// Handler for GetInterviewAnalysisQuery
/// </summary>
public class GetInterviewAnalysisQueryHandler : IRequestHandler<GetInterviewAnalysisQuery, List<AIAnalysisResultDto>>
{
    private readonly ApplicationDbContext _context;

    public GetInterviewAnalysisQueryHandler(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<AIAnalysisResultDto>> Handle(GetInterviewAnalysisQuery request, CancellationToken cancellationToken)
    {
        var analyses = await _context.InterviewFrameAnalyses
            .Where(a => a.InterviewId == request.InterviewId)
            .OrderByDescending(a => a.Timestamp)
            .Take(request.Limit ?? 100)
            .Select(a => new AIAnalysisResultDto
            {
                FaceDetected = a.FaceDetected,
                Emotion = a.Emotion,
                AttentionScore = a.AttentionScore,
                EyeContact = a.EyeContact,
                HeadPose = a.HeadPose,
                Confidence = a.Confidence,
                FrameWidth = a.FrameWidth,
                FrameHeight = a.FrameHeight,
                Timestamp = a.Timestamp
            })
            .ToListAsync(cancellationToken);

        return analyses;
    }
}
