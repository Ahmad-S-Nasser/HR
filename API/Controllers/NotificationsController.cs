using Application.Notifications;
using Application.Notifications.Commands.MarkAllAsRead;
using Application.Notifications.Commands.MarkAsRead;
using Application.Notifications.Queries;
using Application.Notifications.Queries.GetUnreadCount;
using Application.Utilities.Models;
using Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace API.Controllers
{
    [ApiExplorerSettings(GroupName = "Notifications")]
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public NotificationsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<BaseQueryResult<List<NotificationDto>>>> GetNotifications([FromQuery] int count = 20)
        {
            return await this.HandleCommandResult(_mediator.Send(new GetNotificationsQuery { Count = count }));
        }

        [HttpGet("unread-count")]
        public async Task<ActionResult<BaseQueryResult<int>>> GetUnreadCount()
        {
            return await this.HandleCommandResult(_mediator.Send(new GetUnreadNotificationsCountQuery()));
        }

        [HttpPut("{id}/read")]
        public async Task<ActionResult<BaseCommandResult>> MarkAsRead(Guid id)
        {
            return await this.HandleCommandResult(_mediator.Send(new MarkNotificationAsReadCommand { Id = id }));
        }

        [HttpPut("read-all")]
        public async Task<ActionResult<BaseCommandResult>> MarkAllAsRead()
        {
            return await this.HandleCommandResult(_mediator.Send(new MarkAllNotificationsAsReadCommand()));
        }
    }
}
