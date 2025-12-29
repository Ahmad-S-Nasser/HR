using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Assessments.Queries.GetAssessment
{
    public class AssessmentVM
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public string JobTitle { get; set; }
        public string Type { get; set; }
        public string Status { get; set; }
        public string CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public int Duration { get; set; }
        public int TotalQuestions { get; set; }
        public int CandidatesAssigned { get; set; }
        public List<QuestionVM> Questions { get; set; }
    }

    public class QuestionVM
    {
        public Guid Id { get; set; }
        public string Type { get; set; }
        public string QuestionText { get; set; }
        public int Order { get; set; }
        public int Points { get; set; }
        public bool IsAIGenerated { get; set; }
        public string ConfigurationJson { get; set; }
    }

    public record GetAssessmentQuery : IRequest<BaseQueryResult<AssessmentVM>>
    {
        public Guid Id { get; set; }
    }

    public class GetAssessmentQueryHandler : IRequestHandler<GetAssessmentQuery, BaseQueryResult<AssessmentVM>>
    {
        private readonly ApplicationDbContext _context;

        public GetAssessmentQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<AssessmentVM>> Handle(GetAssessmentQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var assessment = await _context.Assessments
                    .Include(a => a.Job)
                    .Include(a => a.Questions)
                    .Include(a => a.AssessmentCandidates)
                    .Include(a => a.CreatedBy)
                    .FirstOrDefaultAsync(a => a.Id == request.Id, cancellationToken);

                if (assessment == null)
                {
                    return new BaseQueryResult<AssessmentVM>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Assessment not found" }
                    };
                }

                var assessmentVM = new AssessmentVM
                {
                    Id = assessment.Id,
                    Title = assessment.Title,
                    JobId = assessment.JobId,
                    JobTitle = assessment.Job?.Title??"",
                    Type = assessment.Type.ToString(),
                    Status = assessment.Status.ToString(),
                    CreatedBy = assessment.CreatedBy?.Name??"",
                    CreatedDate = assessment.CreatedDate,
                    Duration = assessment.Duration,
                    TotalQuestions = assessment.Questions?.Count ?? 0,
                    CandidatesAssigned = assessment.AssessmentCandidates?.Count ?? 0,
                    Questions = assessment.Questions?
                        .OrderBy(q => q.Order)
                        .Select(q => new QuestionVM
                        {
                            Id = q.Id,
                            Type = q.Type.ToString(),
                            QuestionText = q.QuestionText,
                            Order = q.Order,
                            Points = q.Points,
                            IsAIGenerated = q.IsAIGenerated,
                            ConfigurationJson = q.ConfigurationJson
                        })
                        .ToList() ?? new List<QuestionVM>()
                };

                return new BaseQueryResult<AssessmentVM>
                {
                    IsSuccess = true,
                    Data = assessmentVM
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<AssessmentVM>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
