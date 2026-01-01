using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Application.Common.User.Queries.GetUser;
using Application.Utilities.Models;
using Domain.Identity;
using Infrastructure;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace Application.Common.User.Queries.GetUserInfo
{
    public record GetUserInfoQueryResult : BaseCommandResult
    {
        public UserInfo UserInfo { get; set; }
    }
    public class GetUserInfoQuery : IRequest<GetUserInfoQueryResult>
    {
        public string? Id { get; set; }
    }
    public class UserInfo
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
        public List<string> Roles { get; set; } = new List<string>();
        
        // Notification Preferences
        public bool AssessmentsNotificationsEnabled { get; set; }
        public bool InterviewsNotificationsEnabled { get; set; }
        public bool JobSuggestionsNotificationsEnabled { get; set; }
        public bool ApplicationUpdatesNotificationsEnabled { get; set; }
        public bool EmailNotificationsEnabled { get; set; }
        public bool SmsNotificationsEnabled { get; set; }
        public bool InAppNotificationsEnabled { get; set; }
        
        // Privacy Settings
        public bool ProfileVisible { get; set; }
        public bool ShareWithThirdParty { get; set; }
        public bool AllowRecruiterContact { get; set; }

        // Preferences
        public string Language { get; set; }
        public string Timezone { get; set; }
        public string PreferredJobTypes { get; set; }
        public string PreferredDepartments { get; set; }
        public decimal? MinSalary { get; set; }
        public decimal? MaxSalary { get; set; }
    }
    public sealed class GetUserHandler : IRequestHandler<GetUserInfoQuery, GetUserInfoQueryResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ApplicationDbContext _dbContext;
        private readonly ILogger<GetUserHandler> _logger;
        private readonly IHttpContextAccessor _httpContext;

        public GetUserHandler(ApplicationDbContext dbContext, UserManager<ApplicationUser> userManager, ILogger<GetUserHandler> logger, IHttpContextAccessor httpContext)
        {
            _dbContext = dbContext;
            _logger = logger;
            _httpContext = httpContext;
            _userManager = userManager;
        }

        public async Task<GetUserInfoQueryResult> Handle(GetUserInfoQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var userId = request.Id ?? 
                             _httpContext.HttpContext.User.FindFirstValue(JwtRegisteredClaimNames.Jti) ??
                             _httpContext.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
                
                if (string.IsNullOrEmpty(userId))
                {
                    return new GetUserInfoQueryResult
                    {
                        ErrorCode = Domain.Common.ErrorCode.AccessDenied,
                        IsSuccess = false,
                        Errors = { "User ID not found in token." }
                    };
                }

                var user = await _userManager.FindByIdAsync(userId);
                //var user = await _dbContext.Users.Select(x => new UserInfo()
                //    {
                //        Id = x.Id,
                //        Name = x.Name,
                //        Email = x.Email,
                //        PhoneNumber = x.PhoneNumber,
                //    }
                //    )
                //    .FirstOrDefaultAsync(u => u.Id == userId);
                
                
                
                //var user = await _dbContext.Users.FirstOrDefaultAsync(u => u.Id == userId);

                if (user == null)
                {
                    return new GetUserInfoQueryResult
                    {
                        ErrorCode = Domain.Common.ErrorCode.UserNotFound,
                        IsSuccess = false,
                        UserInfo = null
                    };
                }
                var roles = await _userManager.GetRolesAsync(user);
                var userInfo = new UserInfo
                {
                    Email = user.Email,
                    Name = user.Name,
                    Id = user.Id,
                    PhoneNumber = user.PhoneNumber,
                    Roles = roles.ToList(),
                    AssessmentsNotificationsEnabled = user.AssessmentsNotificationsEnabled,
                    InterviewsNotificationsEnabled = user.InterviewsNotificationsEnabled,
                    JobSuggestionsNotificationsEnabled = user.JobSuggestionsNotificationsEnabled,
                    ApplicationUpdatesNotificationsEnabled = user.ApplicationUpdatesNotificationsEnabled,
                    EmailNotificationsEnabled = user.EmailNotificationsEnabled,
                    SmsNotificationsEnabled = user.SmsNotificationsEnabled,
                    InAppNotificationsEnabled = user.InAppNotificationsEnabled,
                    ProfileVisible = user.ProfileVisible,
                    ShareWithThirdParty = user.ShareWithThirdParty,
                    AllowRecruiterContact = user.AllowRecruiterContact,
                    Language = user.Language,
                    Timezone = user.Timezone,
                    PreferredJobTypes = user.PreferredJobTypes,
                    PreferredDepartments = user.PreferredDepartments,
                    MinSalary = user.MinSalary,
                    MaxSalary = user.MaxSalary,
                };
                return new GetUserInfoQueryResult
                {

                    IsSuccess = true,
                    UserInfo = userInfo
                };

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ex);

                return new GetUserInfoQueryResult
                {
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    IsSuccess = false
                };
            }
        }
    }
}
