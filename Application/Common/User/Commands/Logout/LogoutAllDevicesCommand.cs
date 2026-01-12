using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Application.Utilities.Models;
using Domain.Common;
using Domain.Identity;
using System.ComponentModel.DataAnnotations;

namespace Application.Common.User.Commands.Logout
{
    public record LogoutAllDevicesCommandResult : BaseCommandResult
    {
    }

    public record LogoutAllDevicesCommand : IRequest<LogoutAllDevicesCommandResult>
    {
        [Required]
        public string Id { get; set; }
    }

    public sealed class LogoutAllDevicesCommandHandler : IRequestHandler<LogoutAllDevicesCommand, LogoutAllDevicesCommandResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ILogger<LogoutAllDevicesCommandHandler> _logger;

        public LogoutAllDevicesCommandHandler(UserManager<ApplicationUser> userManager, ILogger<LogoutAllDevicesCommandHandler> logger)
        {
            _userManager = userManager;
            _logger = logger;
        }

        public async Task<LogoutAllDevicesCommandResult> Handle(LogoutAllDevicesCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userManager.FindByIdAsync(request.Id);
                if (user == null)
                {
                    return new LogoutAllDevicesCommandResult
                    {
                        ErrorCode = ErrorCode.UserNotFound,
                        IsSuccess = false
                    };
                }

                // Invalidate all tokens by updating the security stamp
                await _userManager.UpdateSecurityStampAsync(user);
                
                return new LogoutAllDevicesCommandResult
                {
                    IsSuccess = true
                };

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ex);
                return new LogoutAllDevicesCommandResult
                {
                    ErrorCode = ErrorCode.Error,
                    IsSuccess = false
                };
            }
        }
    }
}
