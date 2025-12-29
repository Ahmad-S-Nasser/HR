using Application.Services.UserService;
using Application.Utilities.Models;
using Domain.Models;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;

namespace Application.Companies.Commands.InviteUser;

public record InviteUserCommandResult : BaseCommandResult
{
    public string Id { get; set; }
}

public record InviteUserCommand : IRequest<InviteUserCommandResult>
{
    [Required]
    [EmailAddress]
    public string Email { get; set; }
    
    [Required]
    public string Name { get; set; }
    
    [Required]
    public string Role { get; set; }
}

public class InviteUserCommandHandler : IRequestHandler<InviteUserCommand, InviteUserCommandResult>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly IUserService _userService;
    private readonly UserManager<Domain.Identity.ApplicationUser> _userManager;

    public InviteUserCommandHandler(Infrastructure.ApplicationDbContext context, IUserService userService, UserManager<Domain.Identity.ApplicationUser> userManager)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
    }

    public async Task<InviteUserCommandResult> Handle(InviteUserCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            if (currentUser == null || currentUser.CompanyId == null)
            {
                 return new InviteUserCommandResult
                 {
                     IsSuccess = false,
                     ErrorCode = Domain.Common.ErrorCode.UnAuth,
                     Errors = { "User does not belong to a company." }
                 };
            }

            // Check if user already exists
            var existingUser = await _userManager.FindByEmailAsync(request.Email);
            if (existingUser != null)
            {
                return new InviteUserCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { "User with this email already exists." }
                };
            }

            var newUser = new Domain.Identity.ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                Name = request.Name,
                CompanyId = currentUser.CompanyId,
                EmailConfirmed = true,
                IsActive = true,
                CreatedDate = DateTime.UtcNow
            };

            var result = await _userManager.CreateAsync(newUser, "HyrMe@123"); 

            if (!result.Succeeded)
            {
                return new InviteUserCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = result.Errors.Select(e => e.Description).ToList()
                };
            }

            // Assign Role
            await _userManager.AddToRoleAsync(newUser, request.Role);

            return new InviteUserCommandResult
            {
                IsSuccess = true,
                Id = newUser.Id
            };
        }
        catch (Exception ex)
        {
            return new InviteUserCommandResult
            {
                IsSuccess = false,
                ErrorCode = Domain.Common.ErrorCode.Error,
                Errors = { ex.Message }
            };
        }
    }
}
