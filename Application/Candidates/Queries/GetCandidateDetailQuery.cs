using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Candidates.Queries
{
    public record CandidateDetailDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string? Email { get; set; }
        public int Rating { get; set; }
        public string Match { get; set; }
        public string CvStatus { get; set; }
        public DateTime AppliedDate { get; set; }
        public bool IsTopThree { get; set; }
        public CandidateCvDetailDto Cv { get; set; }
        public List<InterviewSummaryDto> Interviews { get; set; }
        public JobSummaryDto Job { get; set; }
    }

    public record CandidateCvDetailDto
    {
        public string FileName { get; set; }
        public string JobTitle { get; set; }
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }
        public string Response { get; set; }
        public AiAnalysisDto? ParsedAnalysis { get; set; }

        public bool IsPublic { get; set; }
    }

    public record AiAnalysisDto
    {
        public string Name { get; set; }
        public int Rating { get; set; }
        public string Justification { get; set; }
        public string MatchPercentage { get; set; }
        public List<string> Strengths { get; set; }
        public List<string> Weaknesses { get; set; }
        public Dictionary<string, string> ExperienceByDomain { get; set; }
    }

    public record InterviewSummaryDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public DateTime ScheduledDate { get; set; }
        public string Status { get; set; }
        public string Type { get; set; }
    }

    public record JobSummaryDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public string Department { get; set; }
    }

    public record GetCandidateDetailQuery(Guid Id) : IRequest<BaseQueryResult<CandidateDetailDto>>;

    public class GetCandidateDetailHandler : IRequestHandler<GetCandidateDetailQuery, BaseQueryResult<CandidateDetailDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly Application.Services.UserService.IUserService _userService;
        private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

        public GetCandidateDetailHandler(
            ApplicationDbContext context,
            Application.Services.UserService.IUserService userService,
            Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
        {
            _context = context;
            _userService = userService;
            _userManager = userManager;
        }

        public async Task<BaseQueryResult<CandidateDetailDto>> Handle(GetCandidateDetailQuery request, CancellationToken cancellationToken)
        {
            try
            {
                // Get current user for authorization

                //if (currentUser == null)
                //{
                //    return new BaseQueryResult<CandidateDetailDto>
                //    {
                //        IsSuccess = false,
                //        ErrorCode = Domain.Common.ErrorCode.UnAuth,
                //        Errors = new List<string> { "User not authenticated" }
                //    };
                //}
                

                // Fetch candidate with all related data
                var candidate = await _context.Candidates
                    .Include(c => c.CandidateCv)
                    .Include(c => c.TopCandidate)
                    .Include(c => c.RankResult)
                        .ThenInclude(rr => rr.Job)
                            .ThenInclude(j => j.CreatedBy)
                    .Include(c => c.User)
                    .Where(c => c.Id == request.Id)
                    .FirstOrDefaultAsync(cancellationToken);

                if (candidate == null)
                {
                    return new BaseQueryResult<CandidateDetailDto>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = new List<string> { "Candidate not found" }
                    };
                }

                // Check authorization
                //if (!isAdmin && currentUser.CompanyId != candidate.RankResult?.Job?.CreatedBy?.CompanyId)
                //{
                //    return new BaseQueryResult<CandidateDetailDto>
                //    {
                //        IsSuccess = false,
                //        ErrorCode = Domain.Common.ErrorCode.AccessDenied,
                //        Errors = new List<string> { "You do not have permission to view this candidate" }
                //    };
                //}

                // Get interviews for this candidate
                var interviews = await _context.Interviews
                    .Where(i => i.CandidateId == candidate.Id)
                    .OrderByDescending(i => i.ScheduledDate)
                    .Select(i => new InterviewSummaryDto
                    {
                        Id = i.Id,
                        Title = i.Title,
                        ScheduledDate = i.ScheduledDate,
                        Status = i.Status.ToString(),
                        Type = i.Type.ToString()
                    })
                    .ToListAsync(cancellationToken);

                // Parse AI response if available
                AiAnalysisDto? parsedAnalysis = null;
                if (!string.IsNullOrWhiteSpace(candidate.CandidateCv?.Response))
                {
                    try
                    {
                        parsedAnalysis = JsonSerializer.Deserialize<AiAnalysisDto>(
                            candidate.CandidateCv.Response,
                            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
                        );
                    }
                    catch
                    {
                        // If parsing fails, leave it null
                    }
                }

                var result = new CandidateDetailDto
                {
                    Id = candidate.Id,
                    Name = candidate.Name,
                    Email = await CheckAccessAsync(candidate) ? candidate.Email : "",
                    Rating = candidate.Rating,
                    Match = candidate.Match,
                    CvStatus = CalculateCvStatus(candidate.Match),
                    AppliedDate = candidate.CreatedDate,
                    IsTopThree = candidate.TopCandidate != null,
                    Cv = new CandidateCvDetailDto
                    {
                        FileName = await CheckAccessAsync(candidate) ? candidate?.CandidateCv?.FileName??"" : "",
                        JobTitle = candidate?.CandidateCv?.JobTitle??"",
                        Strengths = candidate?.CandidateCv?.Strengths??new List<string>(),
                        Weaknesses = candidate?.CandidateCv?.Weaknesses??new List<string>(),
                        Response = candidate?.CandidateCv?.Response??"",
                        ParsedAnalysis = await CheckAccessAsync(candidate) ? parsedAnalysis : null,
                        IsPublic = (bool)(candidate?.CandidateCv?.IsPublic??false)
                    },
                    Interviews = await CheckAccessAsync(candidate) ? interviews : new List<InterviewSummaryDto>(),
                    Job = new JobSummaryDto
                    {
                        Id = candidate.RankResult.Job.Id,
                        Title = candidate.RankResult.Job.Title,
                        Department = candidate.RankResult.Job.Department
                    }
                };

                return new BaseQueryResult<CandidateDetailDto>
                {
                    IsSuccess = true,
                    Data = result
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<CandidateDetailDto>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { ex.Message }
                };
            }
        }
        public async Task<bool> CheckAccessAsync(Candidate candidate)
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var isAdmin = await _userManager.IsInRoleAsync(currentUser, Domain.Common.Constants.Roles.ADMIN);
            if (!isAdmin && currentUser.CompanyId != candidate.RankResult?.Job?.CreatedBy?.CompanyId)
            {
                return candidate.CandidateCv.IsPublic;
            }
            return true;
        }
        private string CalculateCvStatus(string match)
        {
            try
            {
                if (string.IsNullOrEmpty(match)) return "Medium";
                var score = double.Parse(match.Trim('%'));
                if (score >= 90) return "Very Good";
                if (score >= 70) return "Good";
                if (score >= 50) return "Medium";
                return "Low";
            }
            catch
            {
                // Fallback
                return "Medium";
            }
        }
    }
}
