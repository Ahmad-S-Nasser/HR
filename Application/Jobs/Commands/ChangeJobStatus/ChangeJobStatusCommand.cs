using Application.Services.ActivityLogger;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Jobs.Commands.ChangeJobStatus
{

    public record ChangeJobStatusCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }
    public record ChangeJobStatusCommand : IRequest<ChangeJobStatusCommandResult>
    {
        public Guid Id { get; set; }
        public JobStatus Status { get; set; }
    }
    public class ChangeJobStatusCommandHandler : IRequestHandler<ChangeJobStatusCommand, ChangeJobStatusCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityLoggerService _logger;

        public ChangeJobStatusCommandHandler(ApplicationDbContext context, IActivityLoggerService logger)
        {
            this._context = context;
            this._logger = logger;
        }
        public async Task<ChangeJobStatusCommandResult> Handle(ChangeJobStatusCommand request, CancellationToken cancellationToken)
        {
            try
            {
               
                var job = await _context.Job.FirstOrDefaultAsync(j => j.Id == request.Id);
                if (job == null)
                {
                    return new ChangeJobStatusCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job Not Found" }
                    };
                }

                job.Status = request.Status;
                job.StatusChangedDate = DateTime.UtcNow;

                _context.Job.Update(job);
                await _context.SaveChangesAsync();

                // create container if status == published if not exists

                await _logger.LogAsync(
                     action: "Changed Job Status",
                     actionType: Domain.Common.ActivityLogActionType.Vacancy,
                     details: $"Changed job '{job.Title}' status to {request.Status}",
                     entityId: job.Id.ToString()
                 );

                return new ChangeJobStatusCommandResult
                {
                    IsSuccess = true,
                    Id = job.Id,
                };
            }
            catch (Exception ex)
            {
                return new ChangeJobStatusCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
