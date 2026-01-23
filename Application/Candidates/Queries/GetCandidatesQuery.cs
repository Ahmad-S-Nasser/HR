using Application.AI.Commands.DownloadRankResult;
using Application.AI.Commands.StartRankProcess;
using Application.AI.Queries.GetRankStatus;
using Application.Utilities.Extensions;
using Application.Utilities.Models;
using Application.Utilities.Sort;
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
        public string Title { get; set; }
        public string Location { get; set; }
        public List<string> Skills { get; set; }
        public string ImageUrl { get; set; }
        public int Rating { get; set; }
        public string Match { get; set; }
        public CandidateCvDto Cv { get; set; }
        public string? InterviewNumber { get; set; }
        public DateTime? InterviewDate { get; set; }
        public string? InterviewStatus { get; set; }
        public string? InterviewReport { get; set; }
        public bool IsTopThree { get; set; }
        
        public List<CandidateExperienceDto> Experience { get; set; } = new();
        public List<CandidateEducationDto> Education { get; set; } = new();
    }

    public record CandidateExperienceDto(string Company, string Position, string StartDate, string EndDate, string? Location, string? Description, List<string>? Skills);
    public record CandidateEducationDto(string Institution, string Degree, string StartDate, string EndDate, string? Location, string? Gpa);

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
                // Get current user (optional for public view)
                var currentUser = await _userService.GetCurrentUserAsync();
                
                // Check if user is Admin
                var isAdmin = currentUser != null && await _userManager.IsInRoleAsync(currentUser, Domain.Common.Constants.Roles.ADMIN);

                // Build the query with proper includes
                var candidatesQuery = _context.Candidates
                    .Include(c => c.CandidateCv)
                    .Include(c => c.Skills)
                    .Include(c => c.Experience)
                    .Include(c => c.Education)
                    .Include(c => c.User)
                    .Include(c => c.RankResult)
                        .ThenInclude(rr => rr.Job)
                            .ThenInclude(j => j.CreatedBy)
                    .AsQueryable();

                // Apply company filter ONLY if user is logged in and not Admin
                if (currentUser != null && !isAdmin)
                {
                    if (currentUser.CompanyId != null)
                    {
                         // Filter candidates to only show those from jobs created by users in the same company
                         candidatesQuery = candidatesQuery
                            .Where(c => c.RankResult.Job.CreatedBy.CompanyId == currentUser.CompanyId);
                    }
                }
                
                // If anonymous, only show Public CVs
                if (currentUser == null)
                {
                    candidatesQuery = candidatesQuery.Where(c => c.CandidateCv != null && c.CandidateCv.IsPublic);
                }
                // If anonymous, we might want to default to showing nothing or a curated list? 
                // For "Top Candidates" landing page, we likely want to show ALL or specific ones. 
                // Let's assume for now we show all or maybe filtered by a specific flag if needed.
                // But the user prompt implies showing candidates on landing page.
                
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
                        Title = c.Title ?? (c.CandidateCv != null ? c.CandidateCv.JobTitle : "Candidate"),
                        Location = c.Location ?? "Remote",
                        Skills = c.Skills.Select(s => s.Name).ToList(), 
                        ImageUrl = null, // Placeholder as Identity User Image is NotMapped/Complex
                        Rating = c.Rating != 0 ? c.Rating : 5, // Default to 5 if 0 for better UI on landing
                        Match = c.Match,
                        Cv = c.CandidateCv != null ? new CandidateCvDto
                        {
                            FileName = c.CandidateCv.FileName,
                            JobTitle = c.CandidateCv.JobTitle,
                            Rating = c.Rating,
                            Name = c.Name,
                            Match = c.Match,
                            Strengths = c.CandidateCv.Strengths,
                            Weaknesses = c.CandidateCv.Weaknesses,
                            Response = c.CandidateCv.Response,
                        } : null,
                        InterviewNumber = null,
                        InterviewDate = null,
                        InterviewStatus = null,
                        InterviewReport = null,
                        Experience = c.Experience.Select(e => new CandidateExperienceDto(e.Company, e.Position, e.StartDate, e.EndDate, e.Location, e.Description, e.Skills)).ToList(),
                        Education = c.Education.Select(e => new CandidateEducationDto(e.Institution, e.Degree, e.StartDate, e.EndDate, e.Location, e.Gpa)).ToList()
                    })
                    .Sort(request.Sorts)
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
