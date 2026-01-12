using Application.Notifications;
using Application.Utilities.Models;
using Application.Services.UserService;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Notifications.Queries
{
    public record GetNotificationsQuery : IRequest<BaseQueryResult<List<NotificationDto>>>
    {
        public int Count { get; set; } = 20;
    }

    public class GetNotificationsQueryHandler : IRequestHandler<GetNotificationsQuery, BaseQueryResult<List<NotificationDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IUserService _userService;

        public GetNotificationsQueryHandler(ApplicationDbContext context, IUserService userService)
        {
            _context = context;
            _userService = userService;
        }

        public async Task<BaseQueryResult<List<NotificationDto>>> Handle(GetNotificationsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _userService.GetCurrentUserAsync();
                if (user == null)
                {
                    return new BaseQueryResult<List<NotificationDto>>
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.UserNotFound,
                        Errors = { "User not found" }
                    };
                }

                var notifications = await _context.Notifications
                    .Where(n => n.UserId == user.Id)
                    .OrderByDescending(n => n.Timestamp)
                    .Take(request.Count)
                    .Select(n => new NotificationDto
                    {
                        Id = n.Id,
                        Type = n.Type,
                        Title = n.Title,
                        Message = n.Message,
                        Timestamp = n.Timestamp,
                        IsRead = n.IsRead,
                        Priority = n.Priority,
                        ActionUrl = n.ActionUrl
                    })
                    .ToListAsync(cancellationToken);

                return new BaseQueryResult<List<NotificationDto>>
                {
                    IsSuccess = true,
                    Data = notifications
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<List<NotificationDto>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
