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

namespace Application.Common.User.Commands.RegisterCandidate
{
    public record RegisterCandidateCommandResult : BaseCommandResult
    {
        public string? Token { get; set; }
    }

    public record RegisterCandidateCommand : IRequest<RegisterCandidateCommandResult>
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
    public sealed class RegisterCandidateCommandHandler : IRequestHandler<RegisterCandidateCommand, RegisterCandidateCommandResult>
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUserService _userService;
        private readonly ILogger _logger;
        private readonly IMediator mediator;

        public RegisterCandidateCommandHandler(
            ApplicationDbContext dbContext,
            UserManager<ApplicationUser> userManager,
            IUserService userService,
            ILogger<RegisterCandidateCommandHandler> logger,
            IMediator mediator)
        {
            _dbContext = dbContext;
            _userManager = userManager;
            _userService = userService;
            _logger = logger;
            this.mediator = mediator;
        }

        public async Task<RegisterCandidateCommandResult> Handle(RegisterCandidateCommand request, CancellationToken cancellationToken)
        {
            if (await _userManager.Users.AnyAsync(x => x.Email == request.Email))
            {
                return new RegisterCandidateCommandResult { ErrorCode = ErrorCode.DuplicateEmail, Errors = new List<string> { "User already exists with this email." } };
            }

            if (await _userManager.Users.AnyAsync(x => !string.IsNullOrEmpty(request.PhoneNumber) && x.PhoneNumber == request.PhoneNumber))
            {
                return new RegisterCandidateCommandResult { ErrorCode = ErrorCode.DuplicatePhoneNumber, Errors = new List<string> { "Phone number already already taken." } };
            }

            var passwordErrors = await _userManager.ValidatePasswordAsync(request.Password);
            if (passwordErrors.Any())
            {
                return new RegisterCandidateCommandResult { ErrorCode = ErrorCode.InvalidPasswordRequirements, Errors = passwordErrors };
            }

            var user = new ApplicationUser
            {
                Email = request.Email,
                UserName = request.Email,
                Name = request.Name,
                PhoneNumber = request.PhoneNumber,
                PhoneNumberConfirmed = true,
                EmailConfirmed = true, // In real scenario maybe false until email verify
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
                        return new RegisterCandidateCommandResult { IsSuccess = false, ErrorCode = ErrorCode.Error, Errors = result.Errors.Select(x => x.Description).ToList() };
                    }

                    // Enforce Candidate Role
                    var roleResult = await _userService.AssignUserToRolesAsync(user.Id, new List<string> { Roles.CANDIDATE });
                    if (!roleResult.IsSuccess)
                    {
                        await trans.RollbackAsync();
                        return new RegisterCandidateCommandResult
                        {
                            ErrorCode = ErrorCode.Error,
                            IsSuccess = false,
                            Errors = roleResult.Errors
                        };
                    }

                    await trans.CommitAsync();

                    // Auto-login after registration
                    var loginResponse = await mediator.Send(new LoginCommand { UserName = user.Email, Password = request.Password });
                    return new RegisterCandidateCommandResult
                    {
                        IsSuccess = true,
                        Token = loginResponse.IsSuccess ? loginResponse.Token : null
                    };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex.Message, ex);
                    await trans.RollbackAsync();
                    return new RegisterCandidateCommandResult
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
