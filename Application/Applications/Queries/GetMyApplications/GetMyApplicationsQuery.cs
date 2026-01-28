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
using Application.Services.UserService;

namespace Application.Applications.Queries.GetMyApplications
{
    public record MyApplicationVM
    {
        public Guid Id { get; set; }
        public Guid JobId { get; set; }
        public string JobTitle { get; set; }
        public string CompanyName { get; set; }
        public DateTime AppliedDate { get; set; }
        public string Status { get; set; }
        public string? NextStep { get; set; } // Mocked for now to match UI
        public string Location { get; set; }
        public string Type { get; set; }
        public string Salary { get; set; }
    }

    public record GetMyApplicationsQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<MyApplicationVM>>>
    {
    }

    public class GetMyApplicationsQueryHandler : IRequestHandler<GetMyApplicationsQuery, BaseQueryResult<BasePaginatedList<MyApplicationVM>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IUserService _userService;

        public GetMyApplicationsQueryHandler(ApplicationDbContext context, IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<BaseQueryResult<BasePaginatedList<MyApplicationVM>>> Handle(GetMyApplicationsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null)
                {
                    return new BaseQueryResult<BasePaginatedList<MyApplicationVM>> { IsSuccess = false, Errors = { "User not found" } };
                }

                var candidate = await _context.Candidates
                    .FirstOrDefaultAsync(c => c.UserId == user.Id, cancellationToken);

                if (candidate == null)
                {
                    return new BaseQueryResult<BasePaginatedList<MyApplicationVM>> { IsSuccess = false, Errors = { "Candidate profile not found" } };
                }

                var queryable = _context.JobApplications
                    .Include(ja => ja.Job)
                        .ThenInclude(j => j.CreatedBy)
                            .ThenInclude(u => u.Company)
                    .Where(ja => ja.CandidateId == candidate.Id)
                    .OrderByDescending(ja => ja.AppliedDate);

                var paginatedList = await queryable
                    .Select(ja => new MyApplicationVM 
                    {
                        Id = ja.Id,
                        JobId = ja.JobId,
                        JobTitle = ja.Job.Title,
                        CompanyName = ja.Job.CreatedBy != null && ja.Job.CreatedBy.Company != null 
                            ? ja.Job.CreatedBy.Company.Name 
                            : "Hyrme Company", 
                        AppliedDate = ja.AppliedDate,
                        Status = ja.Status.ToString(),
                        NextStep = "Awaiting Update",
                        Location = ja.Job.Location ?? "Remote",
                        Type = ja.Job.JobType.ToString(),
                        Salary = ja.Job.Price.HasValue ? $"${ja.Job.Price.Value:N0}" : "Not disclosed"
                    })
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                return new BaseQueryResult<BasePaginatedList<MyApplicationVM>>
                {
                    IsSuccess = true,
                    Data = paginatedList
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<MyApplicationVM>>
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
