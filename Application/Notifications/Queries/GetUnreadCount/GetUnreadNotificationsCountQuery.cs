using Application.Common.Interfaces;
using Application.Services.UserService;
using Application.Utilities.Models;
using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Notifications.Queries.GetUnreadCount
{
    public record GetUnreadNotificationsCountQuery : IRequest<BaseQueryResult<int>>
    {
    }

    public class GetUnreadNotificationsCountQueryHandler : IRequestHandler<GetUnreadNotificationsCountQuery, BaseQueryResult<int>>
    {
        private readonly INotificationService _notificationService;
        private readonly IUserService _userService;

        public GetUnreadNotificationsCountQueryHandler(INotificationService notificationService, IUserService userService)
        {
            _notificationService = notificationService;
            _userService = userService;
        }

        public async Task<BaseQueryResult<int>> Handle(GetUnreadNotificationsCountQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null)
                {
                    return new BaseQueryResult<int>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.UserNotFound,
                        Errors = { "User not found" }
                    };
                }

                var count = await _notificationService.GetUnreadCountAsync(user.Id);
                return new BaseQueryResult<int>
                {
                    IsSuccess = true,
                    Data = count
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<int>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
