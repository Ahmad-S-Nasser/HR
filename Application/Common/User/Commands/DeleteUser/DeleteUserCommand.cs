using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Application.Utilities.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Infrastructure;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Domain.Identity;
using Domain.Common;

namespace Application.Common.User.Commands.DeleteUser
{
    public record DeleteUserCommandResult : BaseCommandResult
    {

    }
    public record DeleteUserCommand : IRequest<DeleteUserCommandResult>
    {
        [Required(ErrorMessage = nameof(Domain.Common.ErrorCode.FieldRequired), AllowEmptyStrings = false)]
        public string UserId
        {
            get;
            set;
        }
    }
    public sealed class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand, DeleteUserCommandResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DeleteUserCommandHandler(UserManager<ApplicationUser> userManager, IHttpContextAccessor httpContextAccessor)
        {
            _userManager = userManager;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<DeleteUserCommandResult> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
        {
            var currentUserId = _httpContextAccessor.HttpContext?.User.FindFirstValue(JwtRegisteredClaimNames.Jti) ??
                                _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(currentUserId))
            {
                return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.AccessDenied };
            }

            var currentUser = await _userManager.FindByIdAsync(currentUserId);
            var targetUser = await _userManager.FindByIdAsync(request.UserId);

            if (targetUser == null)
            {
                return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.UserNotFound, Errors = { "Target User Not Found." } };
            }

            // 1. Super Admin Protection
            if (targetUser.UserName.ToLower() == "admin")
            {
                return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.InvalidAction, Errors = { "The Super Admin account cannot be deleted." } };
            }

            var currentUserRoles = await _userManager.GetRolesAsync(currentUser);
            var targetUserRoles = await _userManager.GetRolesAsync(targetUser);

            bool isCurrentUserSuperAdmin = currentUser.UserName.ToLower() == "admin";
            bool isTargetUserAdmin = targetUserRoles.Contains("Admin");
            bool isCurrentUserAdmin = currentUserRoles.Contains("Admin");

            // 2. Admin Restrictions
            if (isTargetUserAdmin)
            {
                if (!isCurrentUserSuperAdmin)
                {
                    if (currentUserId == request.UserId)
                    {
                        return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.InvalidAction, Errors = { "Admins cannot delete their own accounts. Please contact the Super Admin." } };
                    }
                    return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.InvalidAction, Errors = { "Admins cannot delete other Admin accounts." } };
                }
            }

            // 3. Prevent non-admins from deleting others (if it's not a self-delete)
            if (currentUserId != request.UserId && !isCurrentUserAdmin && !isCurrentUserSuperAdmin)
            {
                 return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.AccessDenied, Errors = { "You are not authorized to delete this account." } };
            }

            // Soft Delete
            targetUser.IsDeleted = true;
            targetUser.IsActive = false;
            
            var result = await _userManager.UpdateAsync(targetUser);

            if (!result.Succeeded)
            {
                return new DeleteUserCommandResult { IsSuccess = false, ErrorCode = ErrorCode.Error, Errors = result.Errors.Select(e => e.Description).ToList() };
            }

            return new DeleteUserCommandResult { IsSuccess = true };
        }
    }
}
