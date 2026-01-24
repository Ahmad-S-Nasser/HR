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

namespace Application.Assessments.Queries.GetAssessments
{
    public class AssessmentListVM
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
    }

    public record GetAssessmentsQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<AssessmentListVM>>>
    {
       
        public Guid? JobId { get; set; }
        public AssessmentType? Type { get; set; }
        public AssessmentStatus? Status { get; set; }
    }

    public class GetAssessmentsQueryHandler : IRequestHandler<GetAssessmentsQuery, BaseQueryResult<BasePaginatedList<AssessmentListVM>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;

        public GetAssessmentsQueryHandler(ApplicationDbContext context, Application.Services.UserService.IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<BaseQueryResult<BasePaginatedList<AssessmentListVM>>> Handle(GetAssessmentsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();

                var query = _context.Assessments
                    .Include(a => a.Job)
                        .ThenInclude(j => j.CreatedBy)
                    .Include(a => a.Questions)
                    .Include(a => a.AssessmentCandidates)
                    .Include(a => a.CreatedBy)
                    .AsQueryable();

                if (user != null && user.CompanyId.HasValue && user.CompanyId != Guid.Empty)
                {
                    query = query.Where(a => a.Job.CreatedBy.CompanyId == user.CompanyId);
                }

                // Apply filters
                if (request.JobId.HasValue)
                {
                    query = query.Where(a => a.JobId == request.JobId.Value);
                }

                if (request.Type.HasValue)
                {
                    query = query.Where(a => a.Type == request.Type.Value);
                }

                if (request.Status.HasValue)
                {
                    query = query.Where(a => a.Status == request.Status.Value);
                }

                if (!string.IsNullOrEmpty(request.SearchTerm))
                {
                    query = query.Where(a => 
                        a.Title.Contains(request.SearchTerm) || 
                        a.Job.Title.Contains(request.SearchTerm)
                    );
                }

                // Get total count
                var totalCount = await query.CountAsync(cancellationToken);

                // Apply pagination
                var assessments = await query
                    .OrderByDescending(a => a.CreatedDate)
                    .Skip((request.PageNumber - 1) * request.PageSize)
                    .Take(request.PageSize)
                    .Select(a => new AssessmentListVM
                    {
                        Id = a.Id,
                        Title = a.Title,
                        JobId = a.JobId,
                        JobTitle = a.Job.Title,
                        Type = a.Type.ToString(),
                        Status = a.Status.ToString(),
                        CreatedBy = a.CreatedBy != null ? a.CreatedBy.Name:"",
                        CreatedDate = a.CreatedDate,
                        Duration = a.Duration,
                        TotalQuestions = a.Questions.Count,
                        CandidatesAssigned = a.AssessmentCandidates.Count
                    })
                    .ToListAsync(cancellationToken);

                var paginatedList = new BasePaginatedList<AssessmentListVM>(
                    assessments,
                    totalCount,
                    request.PageNumber,
                    request.PageSize
                );

                return new BaseQueryResult<BasePaginatedList<AssessmentListVM>>
                {
                    IsSuccess = true,
                    Data = paginatedList
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<AssessmentListVM>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
