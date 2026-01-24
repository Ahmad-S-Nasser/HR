using Application.Services.UserService;
using Application.Utilities.Models;
using Domain.Models;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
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
    private readonly Application.Common.Interfaces.IEmailService _emailService;
    private readonly IConfiguration _configuration;

    public InviteUserCommandHandler(
        Infrastructure.ApplicationDbContext context, 
        IUserService userService, 
        UserManager<Domain.Identity.ApplicationUser> userManager,
        Application.Common.Interfaces.IEmailService emailService,
        IConfiguration configuration)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
        _emailService = emailService;
        _configuration = configuration;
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

            // Get company information
            var company = await _context.Companies.FindAsync(currentUser.CompanyId);
            if (company == null)
            {
                return new InviteUserCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.NotFound,
                    Errors = { "Company not found." }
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

            // Create user without password
            var newUser = new Domain.Identity.ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                Name = request.Name,
                CompanyId = currentUser.CompanyId,
                EmailConfirmed = false, // User will confirm when they set password
                IsActive = true,
                CreatedDate = DateTime.UtcNow
            };

            // Create with a temporary random password (will be overwritten when user sets their password)
            // Database requires PasswordHash to be non-null, so we generate a temporary one
            var temporaryPassword = Guid.NewGuid().ToString() + "123456!aA@"; 
            var result = await _userManager.CreateAsync(newUser, temporaryPassword);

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

            var resetToken = await _userService.GenerateResetCodeAsync(newUser.Id);

            var frontendUrl = _configuration["FrontendUrl"] ?? "http://localhost:5173";
            var invitationLink = $"{frontendUrl}/reset-password?email={Uri.EscapeDataString(request.Email)}&token={Uri.EscapeDataString(resetToken)}";

            // Send invitation email
            await _emailService.SendInvitationEmailAsync(
                toEmail: request.Email,
                userName: request.Name,
                companyName: company.Name,
                role: request.Role,
                invitationLink: invitationLink
            );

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
                Errors = { ex.Message,ex.ToString() }
            };
        }
    }
}
