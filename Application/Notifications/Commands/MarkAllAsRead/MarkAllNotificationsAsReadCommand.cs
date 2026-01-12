using Application.Common.Interfaces;
using Application.Services.UserService;
using Application.Utilities.Models;
using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Notifications.Commands.MarkAllAsRead
{
    public record MarkAllNotificationsAsReadCommand : IRequest<BaseCommandResult>
    {
    }

    public class MarkAllNotificationsAsReadCommandHandler : IRequestHandler<MarkAllNotificationsAsReadCommand, BaseCommandResult>
    {
        private readonly INotificationService _notificationService;
        private readonly IUserService _userService;

        public MarkAllNotificationsAsReadCommandHandler(INotificationService notificationService, IUserService userService)
        {
            _notificationService = notificationService;
            _userService = userService;
        }

        public async Task<BaseCommandResult> Handle(MarkAllNotificationsAsReadCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null)
                {
                    return new BaseCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.UserNotFound,
                        Errors = { "User not found" }
                    };
                }

                await _notificationService.MarkAllAsReadAsync(user.Id);
                return new BaseCommandResult { IsSuccess = true };
            }
            catch (Exception ex)
            {
                return new BaseCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
