using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Domain.Common;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Candidates.Queries
{
    public record GetMyCandidateAnalysisQuery(Guid? JobId, string? UserId, bool? ExcludeApplied = false) : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>>;

    public record MyCandidateAnalysisDto
    {
        public Guid Id { get; set; }
        public string JobTitle { get; set; }
        public Guid JobId { get; set; }
        public string JobEmailSubject { get; set; }
        public string CompanyName { get; set; }
        public int Rating { get; set; }
        public string Match { get; set; }
        public string MatchStatus { get; set; }
        public bool IsTopCandidate { get; set; }
        public DateTime AnalysisDate { get; set; }
        
        // CV Analysis Details
        public CandidateCvAnalysisDto? CvAnalysis { get; set; }
        public TopCandidateAnalysisDto? TopCandidateAnalysis { get; set; }
    }

    public record CandidateCvAnalysisDto
    {
        public string FileName { get; set; }
        public string JobTitle { get; set; }
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }
        public string Response { get; set; }
    }

    public record TopCandidateAnalysisDto
    {
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }
    }

    public class GetMyCandidateAnalysisQueryHandler : IRequestHandler<GetMyCandidateAnalysisQuery, BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>>
    {
        private readonly ApplicationDbContext _context;

        public GetMyCandidateAnalysisQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>> Handle(GetMyCandidateAnalysisQuery request, CancellationToken cancellationToken)
        {
            try
            {
                // Get current user ID from context (will be passed from controller)
                var query = _context.Candidates
                    .Include(c => c.CandidateCv)
                    .Include(c => c.TopCandidate)
                    .Include(c => c.RankResult)
                        .ThenInclude(rr => rr.Job)
                            .ThenInclude(j => j.CreatedBy)
                                .ThenInclude(u => u.Company)
                    .Where(c => c.UserId != null); // Only candidates linked to users

                // Filter by current user
                if (!string.IsNullOrEmpty(request.UserId))
                {
                    query = query.Where(c => c.UserId == request.UserId);
                }

                // Filter by JobId if specified
                if (request.JobId.HasValue)
                {
                    query = query.Where(c => c.RankResult.JobId == request.JobId);
                }

                if (request.ExcludeApplied == true)
                {
                    query = query.Where(c => !_context.JobApplications
                        .Any(ja => ja.CandidateId == c.Id && ja.JobId == (c.RankResult.JobId ?? Guid.Empty)));
                }

                var candidates = await query
                    .Select(c => new MyCandidateAnalysisDto
                    {
                        Id = c.Id,
                        JobId = c.RankResult.JobId ?? Guid.Empty,
                        JobTitle = c.RankResult.Job.Title ?? "Unknown Position",
                        JobEmailSubject = c.RankResult.Job.EmailSubject ?? "",
                        CompanyName = c.RankResult.Job.CreatedBy != null && c.RankResult.Job.CreatedBy.Company != null 
                            ? c.RankResult.Job.CreatedBy.Company.Name 
                            : "Confidential",
                        Rating = c.Rating,
                        Match = c.Match,
                        MatchStatus = GetMatchStatus(c.Match),
                        IsTopCandidate = c.TopCandidate != null,
                        AnalysisDate = c.RankResult.GeneratedAt,
                        CvAnalysis = c.CandidateCv != null ? new CandidateCvAnalysisDto
                        {
                            FileName = c.CandidateCv.FileName,
                            JobTitle = c.CandidateCv.JobTitle,
                            Strengths = c.CandidateCv.Strengths,
                            Weaknesses = c.CandidateCv.Weaknesses,
                            Response = c.CandidateCv.Response
                        } : null,
                        TopCandidateAnalysis = c.TopCandidate != null ? new TopCandidateAnalysisDto
                        {
                            Strengths = c.TopCandidate.Strengths,
                            Weaknesses = c.TopCandidate.Weaknesses
                        } : null
                    })
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                return new BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>
                {
                    IsSuccess = true,
                    Data = candidates
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>
                {
                    IsSuccess = false,
                    ErrorCode = ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }
        }

        private static string GetMatchStatus(string match)
        {
            if (string.IsNullOrEmpty(match)) return "Unknown";
            
            var matchValue = double.Parse(match.TrimEnd('%'));
            if (matchValue >= 90) return "Excellent Match";
            if (matchValue >= 75) return "Good Match";
            if (matchValue >= 60) return "Fair Match";
            return "Below Average";
        }
    }
}
