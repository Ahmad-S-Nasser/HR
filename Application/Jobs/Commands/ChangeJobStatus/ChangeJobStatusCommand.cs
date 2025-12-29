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

        public ChangeJobStatusCommandHandler(ApplicationDbContext context)
        {
            this._context = context;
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
