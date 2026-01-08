using Application.Services.ActivityLogger;
using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Jobs.Commands.DeleteJob
{
    public record DeleteJobCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }
    public record DeleteJobCommand : IRequest<DeleteJobCommandResult>
    {
        public Guid Id { get; set; }
    }
    public class DeleteJobCommandHandler : IRequestHandler<DeleteJobCommand, DeleteJobCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityLoggerService _logger;

        public DeleteJobCommandHandler(ApplicationDbContext context, IActivityLoggerService logger)
        {
            this._context = context;
            this._logger = logger;
        }
        public async Task<DeleteJobCommandResult> Handle(DeleteJobCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var job = await _context.Job.FirstOrDefaultAsync(j => j.Id == request.Id);
                if (job == null)
                {
                    return new DeleteJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job Not Found" }
                    };
                }  
                _context.Job.Remove(job);
                await _context.SaveChangesAsync();

                await _logger.LogAsync(
                     action: "Deleted Job",
                     actionType: Domain.Common.ActivityLogActionType.Vacancy,
                     details: $"Deleted job '{job.Title}'",
                     entityId: job.Id.ToString()
                 );

                return new DeleteJobCommandResult
                {
                    IsSuccess = true,
                    Id = job.Id,
                };
            }
            catch (Exception ex)
            {
                return new DeleteJobCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
