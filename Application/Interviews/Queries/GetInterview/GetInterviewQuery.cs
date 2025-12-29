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

namespace Application.Interviews.Queries.GetInterview
{
    public class InterviewQuestionVM
    {
        public Guid Id { get; set; }
        public string QuestionText { get; set; }
        public string QuestionType { get; set; }
        public string DifficultyLevel { get; set; }
        public bool IsAIGenerated { get; set; }
        public string ConfigurationJson { get; set; }
        public int Order { get; set; }
    }

    public class InterviewerVM
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Role { get; set; }
        public string Email { get; set; }
    }

    public class InterviewVM
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public string JobTitle { get; set; }
        public Guid CandidateId { get; set; }
        public string CandidateName { get; set; }
        public string Type { get; set; }
        public string Round { get; set; }
        public DateTime ScheduledDate { get; set; }
        public int Duration { get; set; }
        public string Status { get; set; }
        public string PreparationNotes { get; set; }
        public string InterviewGuideUrl { get; set; }
        public bool EnableWebcamMonitoring { get; set; }
        public bool RequireIdVerification { get; set; }
        public string CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public List<InterviewQuestionVM> Questions { get; set; }
        public List<InterviewerVM> Interviewers { get; set; }
    }

    public record GetInterviewQuery : IRequest<BaseQueryResult<InterviewVM>>
    {
        public Guid Id { get; set; }
    }

    public class GetInterviewQueryHandler : IRequestHandler<GetInterviewQuery, BaseQueryResult<InterviewVM>>
    {
        private readonly ApplicationDbContext _context;

        public GetInterviewQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<InterviewVM>> Handle(GetInterviewQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var interview = await _context.Interviews
                    .Include(i => i.Job)
                    .Include(i => i.Candidate)
                    .Include(i => i.Questions)
                    .Include(i => i.Interviewers)
                    .FirstOrDefaultAsync(i => i.Id == request.Id, cancellationToken);

                if (interview == null)
                {
                    return new BaseQueryResult<InterviewVM>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Interview not found" }
                    };
                }

                var interviewVm = new InterviewVM
                {
                    Id = interview.Id,
                    Title = interview.Title,
                    JobId = interview.JobId,
                    JobTitle = interview.Job.Title,
                    CandidateId = interview.CandidateId,
                    CandidateName = interview.Candidate.Name,
                    Type = interview.Type.ToString(),
                    Round = interview.Round.ToString(),
                    ScheduledDate = interview.ScheduledDate,
                    Duration = interview.Duration,
                    Status = interview.Status.ToString(),
                    PreparationNotes = interview.PreparationNotes,
                    InterviewGuideUrl = interview.InterviewGuideUrl,
                    EnableWebcamMonitoring = interview.EnableWebcamMonitoring,
                    RequireIdVerification = interview.RequireIdVerification,
                    CreatedBy = interview.CreatedBy,
                    CreatedDate = interview.CreatedDate,
                    Questions = interview.Questions.OrderBy(q => q.Order).Select(q => new InterviewQuestionVM
                    {
                        Id = q.Id,
                        QuestionText = q.QuestionText,
                        QuestionType = q.QuestionType.ToString(),
                        DifficultyLevel = q.DifficultyLevel.ToString(),
                        IsAIGenerated = q.IsAIGenerated,
                        ConfigurationJson = q.ConfigurationJson,
                        Order = q.Order
                    }).ToList(),
                    Interviewers = interview.Interviewers.Select(i => new InterviewerVM
                    {
                        Id = i.Id,
                        Name = i.Name,
                        Role = i.Role,
                        Email = i.Email
                    }).ToList()
                };

                return new BaseQueryResult<InterviewVM>
                {
                    IsSuccess = true,
                    Data = interviewVm
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<InterviewVM>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
