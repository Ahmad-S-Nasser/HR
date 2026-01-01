using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Domain.Identity;
using Domain.Common;
using Application.Utilities.Models;
using Infrastructure;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;

namespace Application.Common.User.Queries.ExportUserData
{
    public record ExportUserDataQueryResult : BaseCommandResult
    {
        public string JsonData { get; set; }
    }

    public record ExportUserDataQuery : IRequest<ExportUserDataQueryResult>
    {
    }

    public sealed class ExportUserDataQueryHandler : IRequestHandler<ExportUserDataQuery, ExportUserDataQueryResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ApplicationDbContext _dbContext;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public ExportUserDataQueryHandler(UserManager<ApplicationUser> userManager, ApplicationDbContext dbContext, IHttpContextAccessor httpContextAccessor)
        {
            _userManager = userManager;
            _dbContext = dbContext;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<ExportUserDataQueryResult> Handle(ExportUserDataQuery request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(JwtRegisteredClaimNames.Jti) ??
                         _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return new ExportUserDataQueryResult { IsSuccess = false, ErrorCode = ErrorCode.AccessDenied };
            }

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                return new ExportUserDataQueryResult { IsSuccess = false, ErrorCode = ErrorCode.UserNotFound };
            }

            var candidates = await _dbContext.Candidates
                .Where(c => c.UserId == userId)
                .ToListAsync(cancellationToken);

            var candidateIds = candidates.Select(c => c.Id).ToList();

            var jobApplications = await _dbContext.JobApplications
                .Include(ja => ja.Job)
                .Where(ja => candidateIds.Contains(ja.CandidateId))
                .ToListAsync(cancellationToken);

            var assessments = await _dbContext.AssessmentCandidates
                .Include(ac => ac.Assessment)
                .Where(ac => candidateIds.Contains(ac.CandidateId))
                .ToListAsync(cancellationToken);

            var exportData = new
            {
                Profile = new
                {
                    user.Id,
                    user.UserName,
                    user.Email,
                    user.Name,
                    user.PhoneNumber,
                    user.CreatedDate,
                    user.Language,
                    user.Timezone,
                    user.PreferredJobTypes,
                    user.PreferredDepartments,
                    user.MinSalary,
                    user.MaxSalary
                },
                Preferences = new
                {
                    user.AssessmentsNotificationsEnabled,
                    user.InterviewsNotificationsEnabled,
                    user.JobSuggestionsNotificationsEnabled,
                    user.ApplicationUpdatesNotificationsEnabled,
                    user.EmailNotificationsEnabled,
                    user.SmsNotificationsEnabled,
                    user.InAppNotificationsEnabled,
                    user.ProfileVisible,
                    user.ShareWithThirdParty,
                    user.AllowRecruiterContact
                },
                JobApplications = jobApplications.Select(ja => new
                {
                    ja.Id,
                    JobTitle = ja.Job?.Title,
                    ja.AppliedDate,
                    ja.Status
                }),
                Assessments = assessments.Select(ac => new
                {
                    ac.Id,
                    AssessmentTitle = ac.Assessment?.Title,
                    ac.AssignedDate,
                    ac.CompletedDate,
                    ac.Status,
                    ac.Score
                })
            };

            var json = JsonSerializer.Serialize(exportData, new JsonSerializerOptions { WriteIndented = true });

            return new ExportUserDataQueryResult
            {
                IsSuccess = true,
                JsonData = json
            };
        }
    }
}
