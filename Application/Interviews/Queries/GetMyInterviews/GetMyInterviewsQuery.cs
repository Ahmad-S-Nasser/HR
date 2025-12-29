using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Application.Interviews.Queries.GetMyInterviews
{
    public record GetMyInterviewsQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<InterviewListVM>>>
    {
        public InterviewStatus? Status { get; set; }
        public InterviewRound? Round { get; set; }
    }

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

    public class GetMyInterviewsQueryHandler : IRequestHandler<GetMyInterviewsQuery, BaseQueryResult<BasePaginatedList<InterviewListVM>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public GetMyInterviewsQueryHandler(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<BaseQueryResult<BasePaginatedList<InterviewListVM>>> Handle(GetMyInterviewsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                // Get current user's email from JWT claims
                var userEmail = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.Email)?.Value;
                
                if (string.IsNullOrEmpty(userEmail))
                {
                    return new BaseQueryResult<BasePaginatedList<InterviewListVM>>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.AccessDenied,
                        Errors = new List<string> { "User not authenticated" }
                    };
                }

                // Find candidate by email (exact match for security)
                var candidate = await _context.Candidates
                    .FirstOrDefaultAsync(c => c.Email == userEmail, cancellationToken);

                if (candidate == null)
                {
                    return new BaseQueryResult<BasePaginatedList<InterviewListVM>>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = new List<string> { "Candidate profile not found" }
                    };
                }

                var query = _context.Interviews
                    .Include(i => i.Job)
                    .Include(i => i.Candidate)
                    .Include(i => i.Questions)
                    .Include(i => i.Interviewers)
                    .Where(i => i.CandidateId == candidate.Id)
                    .AsQueryable();

                // Apply filters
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
