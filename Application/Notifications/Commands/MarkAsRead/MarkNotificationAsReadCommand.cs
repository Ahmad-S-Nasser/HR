using Application.Common.Interfaces;
using Application.Utilities.Models;
using MediatR;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Notifications.Commands.MarkAsRead
{
    public record MarkNotificationAsReadCommand : IRequest<BaseCommandResult>
    {
        public Guid Id { get; set; }
    }

    public class MarkNotificationAsReadCommandHandler : IRequestHandler<MarkNotificationAsReadCommand, BaseCommandResult>
    {
        private readonly INotificationService _notificationService;

        public MarkNotificationAsReadCommandHandler(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        public async Task<BaseCommandResult> Handle(MarkNotificationAsReadCommand request, CancellationToken cancellationToken)
        {
            try
            {
                await _notificationService.MarkAsReadAsync(request.Id);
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
