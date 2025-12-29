using Application.AI.Commands.DownloadRankResult;
using Application.AI.Commands.StartRankProcess;
using Application.AI.Queries.GetRankStatus;
using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Candidates.Queries
{
    public record CandidateCvDto
    {
        public string FileName { get; set; }

        public string JobTitle { get; set; }
        public int Rating { get; set; }
        public string Name { get; set; }
        public string Match { get; set; }
        public string CVStatus
        {
            get
            {
                if (double.Parse(Match.Trim('%')) >= 90)
                {
                    return "Very Good";
                }
                else if (double.Parse(Match.Trim('%')) >= 70)
                {
                    return "Good";
                }
                else if (double.Parse(Match.Trim('%')) >= 50)
                {
                    return "Medium";
                }
                else
                {
                    return "Low";
                }
            }
        }
        public string? Date
        {
            get
            {
                return FileName?.Split('T')[0];
            }
        }
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }
        public string Response { get; set; }

    }

    public record CandidateDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public int Rating { get; set; }
        public string Match { get; set; }
        public CandidateCvDto Cv { get; set; }
        public string? InterviewNumber { get; set; }
        public DateTime? InterviewDate { get; set; }
        public string? InterviewStatus { get; set; }
        public string? InterviewReport { get; set; }
        public bool IsTopThree { get; set; }
    }

    public record GetCandidatesQuery(Guid? Id, Guid? JobId) : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<CandidateDto>>>;

    public record AIProcessVM
    {
        public Guid RankProcessID { get; set; }
        public string Status { get; set; }
        public DateTime EndDate { get; set; }
    }
    public class GetCandidatesHandler : IRequestHandler<GetCandidatesQuery, BaseQueryResult<BasePaginatedList<CandidateDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMediator _mediator;
        private readonly Application.Services.UserService.IUserService _userService;
        private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

        public GetCandidatesHandler(
            ApplicationDbContext context, 
            IMediator mediator,
            Application.Services.UserService.IUserService userService,
            Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
        {
            _context = context;
            this._mediator = mediator;
            _userService = userService;
            _userManager = userManager;
        }

        public async Task<BaseQueryResult<BasePaginatedList<CandidateDto>>> Handle(GetCandidatesQuery request, CancellationToken cancellationToken)
        {
            try
            {
                // Get current user
                var currentUser = await _userService.GetCurrentUserAsync();
                if (currentUser == null)
                {
                    return new BaseQueryResult<BasePaginatedList<CandidateDto>>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.UnAuth,
                        Errors = new List<string> { "User not authenticated" }
                    };
                }

                // Check if user is Admin
                var isAdmin = await _userManager.IsInRoleAsync(currentUser, Domain.Common.Constants.Roles.ADMIN);

                // Build the query with proper includes for company filtering
                var candidatesQuery = _context.Candidates
                    .Include(c => c.CandidateCv)
                    .Include(c => c.RankResult)
                        .ThenInclude(rr => rr.Job)
                            .ThenInclude(j => j.CreatedBy)
                    .AsQueryable();

                // Apply company filter if user is not Admin
                if (!isAdmin)
                {
                    if (currentUser.CompanyId == null)
                    {
                        return new BaseQueryResult<BasePaginatedList<CandidateDto>>
                        {
                            IsSuccess = false,
                            ErrorCode = Domain.Common.ErrorCode.AccessDenied,
                            Errors = new List<string> { "User does not belong to any company" }
                        };
                    }

                    // Filter candidates to only show those from jobs created by users in the same company
                    candidatesQuery = candidatesQuery
                        .Where(c => c.RankResult.Job.CreatedBy.CompanyId == currentUser.CompanyId);
                }

                // Apply JobId filter if provided
                if (request.JobId != null)
                {
                    candidatesQuery = candidatesQuery.Where(c => c.RankResult.JobId == request.JobId);
                }

                // Apply Id filter if provided
                if (request.Id != null)
                {
                    candidatesQuery = candidatesQuery.Where(c => c.Id == request.Id);
                }

                // Project to DTO and paginate
                var candidates = await candidatesQuery
                    .Select(c => new CandidateDto
                    {
                        IsTopThree = c.TopCandidate != null,
                        Id = c.Id,
                        Name = c.Name,
                        Rating = c.Rating,
                        Match = c.Match,
                        Cv = new CandidateCvDto
                        {
                            FileName = c.CandidateCv.FileName,
                            JobTitle = c.CandidateCv.JobTitle,
                            Rating = c.Rating,
                            Name = c.Name,
                            Match = c.Match,
                            Strengths = c.CandidateCv.Strengths,
                            Weaknesses = c.CandidateCv.Weaknesses,
                            Response = c.CandidateCv.Response,
                        },
                        InterviewNumber = null,
                        InterviewDate = null,
                        InterviewStatus = null,
                        InterviewReport = null
                    })
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                return new BaseQueryResult<BasePaginatedList<CandidateDto>>
                {
                    IsSuccess = true,
                    Data = candidates,
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<CandidateDto>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }

        }
    }

}
