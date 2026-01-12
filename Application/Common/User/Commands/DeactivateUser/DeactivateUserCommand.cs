using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Domain.Identity;
using Domain.Common;
using Application.Utilities.Models;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;

namespace Application.Common.User.Commands.DeactivateUser
{
    public record DeactivateUserCommandResult : BaseCommandResult
    {
    }

    public record DeactivateUserCommand : IRequest<DeactivateUserCommandResult>
    {
    }

    public sealed class DeactivateUserCommandHandler : IRequestHandler<DeactivateUserCommand, DeactivateUserCommandResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DeactivateUserCommandHandler(UserManager<ApplicationUser> userManager, IHttpContextAccessor httpContextAccessor)
        {
            _userManager = userManager;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<DeactivateUserCommandResult> Handle(DeactivateUserCommand request, CancellationToken cancellationToken)
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(JwtRegisteredClaimNames.Jti) ??
                         _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return new DeactivateUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.AccessDenied };
            }

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                return new DeactivateUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.UserNotFound };
            }

            if (user.UserName.ToLower() == "admin")
            {
                return new DeactivateUserCommandResult 
                { 
                    IsSuccess = false, 
                    ErrorCode = ErrorCode.InvalidAction, 
                    Errors = { "The Super Admin account cannot be deactivated." } 
                };
            }

            user.IsActive = false;
            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
            {
                return new DeactivateUserCommandResult 
                { 
                    IsSuccess = false, 
                    ErrorCode = ErrorCode.Error, 
                    Errors = result.Errors.Select(e => e.Description).ToList() 
                };
            }

            return new DeactivateUserCommandResult { IsSuccess = true };
        }
    }
}
