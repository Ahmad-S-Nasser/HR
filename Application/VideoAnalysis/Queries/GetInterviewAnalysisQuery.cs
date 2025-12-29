using Application.VideoAnalysis.Models;
using MediatR;

namespace Application.VideoAnalysis.Queries;

/// <summary>
/// Query to retrieve analysis history for an interview
/// </summary>
public class GetInterviewAnalysisQuery : IRequest<List<AIAnalysisResultDto>>
{
    public Guid InterviewId { get; set; }
    public int? Limit { get; set; } = 100;
}
