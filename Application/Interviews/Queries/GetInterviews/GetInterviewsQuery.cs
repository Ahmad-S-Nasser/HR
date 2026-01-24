using Application.Utilities.Extensions;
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

namespace Application.Interviews.Queries.GetInterviews
{
    public class InterviewListVM
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public string JobTitle { get; set; }
        public string CandidateName { get; set; }
        public string Type { get; set; }
        public string Round { get; set; }
        public DateTime ScheduledDate { get; set; }
        public int Duration { get; set; }
        public string Status { get; set; }
        public int QuestionCount { get; set; }
        public int InterviewerCount { get; set; }
    }

    public record GetInterviewsQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<InterviewListVM>>>
    {
        public Guid? JobId { get; set; }
        public Guid? CandidateId { get; set; }
        public InterviewStatus? Status { get; set; }
        public InterviewRound? Round { get; set; }
    }

    public class GetInterviewsQueryHandler : IRequestHandler<GetInterviewsQuery, BaseQueryResult<BasePaginatedList<InterviewListVM>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public GetInterviewsQueryHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<BaseQueryResult<BasePaginatedList<InterviewListVM>>> Handle(GetInterviewsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();

                var query = _context.Interviews
                    .Include(i => i.Job)
                        .ThenInclude(j => j.CreatedBy)
                    .Include(i => i.Candidate)
                    .Include(i => i.Questions)
                    .Include(i => i.Interviewers)
                    .AsQueryable();

                if (user != null && user.CompanyId.HasValue && user.CompanyId != Guid.Empty)
                {
                    query = query.Where(i => i.Job.CreatedBy.CompanyId == user.CompanyId);
                }

                // Apply filters
                if (request.JobId.HasValue)
                    query = query.Where(i => i.JobId == request.JobId.Value);

                if (request.CandidateId.HasValue)
                    query = query.Where(i => i.CandidateId == request.CandidateId.Value);

                if (request.Status.HasValue)
                    query = query.Where(i => i.Status == request.Status.Value);

                if (request.Round.HasValue)
                    query = query.Where(i => i.Round == request.Round.Value);

                var interviews = await query
                    .Select(i => new InterviewListVM
                    {
                        Id = i.Id,
                        Title = i.Title,
                        JobTitle = i.Job.Title,
                        CandidateName = i.Candidate.Name,
                        Type = i.Type.ToString(),
                        Round = i.Round.ToString(),
                        ScheduledDate = i.ScheduledDate,
                        Duration = i.Duration,
                        Status = i.Status.ToString(),
                        QuestionCount = i.Questions.Count,
                        InterviewerCount = i.Interviewers.Count
                    })
                    .OrderByDescending(i => i.ScheduledDate)
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                return new BaseQueryResult<BasePaginatedList<InterviewListVM>>
                {
                    IsSuccess = true,
                    Data = interviews
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<InterviewListVM>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }
        }
    }
}
