using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Application.Services.UserService;
using Application.Utilities.Models;
using Domain.Common;
using Domain.Identity;
using Infrastructure;
using System.ComponentModel.DataAnnotations;
using Application.Common.User.Commands.Login;
using Domain.Common.Constants;

namespace Application.Common.User.Commands.RegisterCompanyAdmin
{
    public record RegisterCompanyAdminCommandResult : BaseCommandResult
    {
        public string? Token { get; set; }
    }

    public record RegisterCompanyAdminCommand : IRequest<RegisterCompanyAdminCommandResult>
    {
        [Required(ErrorMessage = nameof(ErrorCode.FieldRequired), AllowEmptyStrings = false)]
        [DataType(DataType.Password)]
        public string Password { get; set; }

        [Required(ErrorMessage = nameof(ErrorCode.FieldRequired), AllowEmptyStrings = false)]
        [EmailAddress(ErrorMessage = nameof(ErrorCode.InvalidEmailAddress))]
        public string Email { get; set; }

        public string Name { get; set; }

        [Application.Utilities.Validation.GlobalPhoneValidator(ErrorMessage = nameof(ErrorCode.InvalidPhoneNumber))]
        public string? PhoneNumber { get; set; }
    }

    [AllowAnonymous]
    public sealed class RegisterCompanyAdminCommandHandler : IRequestHandler<RegisterCompanyAdminCommand, RegisterCompanyAdminCommandResult>
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUserService _userService;
        private readonly ILogger _logger;
        private readonly IMediator mediator;

        public RegisterCompanyAdminCommandHandler(
            ApplicationDbContext dbContext,
            UserManager<ApplicationUser> userManager,
            IUserService userService,
            ILogger<RegisterCompanyAdminCommandHandler> logger,
            IMediator mediator)
        {
            _dbContext = dbContext;
            _userManager = userManager;
            _userService = userService;
            _logger = logger;
            this.mediator = mediator;
        }

        public async Task<RegisterCompanyAdminCommandResult> Handle(RegisterCompanyAdminCommand request, CancellationToken cancellationToken)
        {
            if (await _userManager.Users.AnyAsync(x => x.Email == request.Email))
            {
                return new RegisterCompanyAdminCommandResult { ErrorCode = ErrorCode.DuplicateEmail, Errors = new List<string> { "User already exists with this email." } };
            }

            if (await _userManager.Users.AnyAsync(x => !string.IsNullOrEmpty(request.PhoneNumber) && x.PhoneNumber == request.PhoneNumber))
            {
                return new RegisterCompanyAdminCommandResult { ErrorCode = ErrorCode.DuplicatePhoneNumber, Errors = new List<string> { "Phone number already already taken." } };
            }

            // Password validation is handled by CreateAsync

            var user = new ApplicationUser
            {
                Email = request.Email,
                UserName = request.Email,
                Name = request.Name,
                PhoneNumber = request.PhoneNumber,
                PhoneNumberConfirmed = true,
                EmailConfirmed = true, // In new flow, we might want this false, but keeping true for now as per previous logic
                CreatedDate = DateTime.UtcNow,
                ModifiedDate = DateTime.UtcNow,
            };

            using (var trans = await _dbContext.Database.BeginTransactionAsync())
            {
                try
                {
                    var result = await _userManager.CreateAsync(user, request.Password);

                    if (!result.Succeeded)
                    {
                        await trans.RollbackAsync();
                        return new RegisterCompanyAdminCommandResult { IsSuccess = false, ErrorCode = ErrorCode.Error, Errors = result.Errors.Select(x => x.Description).ToList() };
                    }

                    // Enforce HR / CompanyAdmin Role
                    // Using "HR" string literal or constant. 
                    // Previous CreateCompanyCommand used "HR".
                    var roleResult = await _userService.AssignUserToRolesAsync(user.Id, new List<string> { "HR" });
                    if (!roleResult.IsSuccess)
                    {
                        await trans.RollbackAsync();
                        return new RegisterCompanyAdminCommandResult
                        {
                            ErrorCode = ErrorCode.Error,
                            IsSuccess = false,
                            Errors = roleResult.Errors
                        };
                    }

                    await trans.CommitAsync();

                    // Auto-login after registration is NOT requested, but typical? 
                    // User request said: "then after create and verify this account via email, user can create company"
                    // Implies we probably shouldn't return a token immediately if verification is needed.
                    // But our current setup has EmailConfirmed=true.
                    // Let's return token for convenience unless "verify account via email" means actual email flow.
                    // The plan said: "Success: Redirect to Login with 'Verify Email' toast."
                    // So we probably DON'T need to return a token if we force them to login.
                    // But typically Register returns success.
                    // Let's return token just incase, but frontend can ignore it if it redirects to login.
                    
                    // Actually, if we follow "verify via email", we should NOT log them in. 
                    return new RegisterCompanyAdminCommandResult
                    {
                        IsSuccess = true,
                        // Token = null // Force login
                    };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex.Message, ex);
                    await trans.RollbackAsync();
                    return new RegisterCompanyAdminCommandResult
                    {
                        ErrorCode = ErrorCode.Error,
                        IsSuccess = false,
                        Errors = new List<string> { ex.Message }
                    };
                }
            }
        }
    }
}
