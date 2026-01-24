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
using System.Text.Json;
using System.Threading.Tasks;

namespace Application.Jobs.Commands.UpdateJob
{
    public record UpdateJobCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record UpdateJobCommand : IRequest<UpdateJobCommandResult>
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        
        // UI-friendly experience range format (e.g., "2-3", "5-8", "8+")
        public string? ExperienceRange { get; set; }
        
        // Legacy numeric properties (for backward compatibility)
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        
        [EmailAddress]
        public string? Email { get; set; }
        
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        
        [Precision(18, 2)]
        public decimal? Price { get; set; }

        // Structured Job Description
        public string? AboutThisJob { get; set; }
        public List<string>? Responsibilities { get; set; }
        public List<string>? Qualifications { get; set; }
        public Application.Jobs.Commands.CreateJob.JobBenefits? Benefits { get; set; }
        public JobType JobType { get; set; }
    }

    public class UpdateJobCommandHandler : IRequestHandler<UpdateJobCommand, UpdateJobCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityLoggerService _logger;

        public UpdateJobCommandHandler(ApplicationDbContext context, IActivityLoggerService logger)
        {
            this._context = context;
            this._logger = logger;
        }

        public async Task<UpdateJobCommandResult> Handle(UpdateJobCommand request, CancellationToken cancellationToken)
        {
            try
            {
                // Parse ExperienceRange if provided (UI format like "2-3" or "8+")
                if (!string.IsNullOrEmpty(request.ExperienceRange))
                {
                    var parts = request.ExperienceRange.Trim().Split('-');
                    if (parts.Length == 2)
                    {
                        if (double.TryParse(parts[0].Trim(), out double start) && 
                            double.TryParse(parts[1].Replace("+", "").Trim(), out double end))
                        {
                            request.StartExperienceRange = start;
                            request.EndExperienceRange = end;
                        }
                    }
                    else if (parts.Length == 1)
                    {
                        var value = parts[0].Replace("+", "").Trim();
                        if (double.TryParse(value, out double years))
                        {
                            request.StartExperienceRange = years;
                            request.EndExperienceRange = years + 100;
                        }
                    }
                }

                if (request.StartExperienceRange < 0)
                {
                    return new UpdateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.InvalidNoExperienceRange,
                        Errors = { "Start Experience Range must not be less than zero" }
                    };
                }
                if (request.EndExperienceRange < 0)
                {
                    return new UpdateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.InvalidNoExperienceRange,
                        Errors = { "End Experience Range must not be less than zero" }
                    };
                }
                if (request.EndExperienceRange < request.StartExperienceRange)
                {
                    return new UpdateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.InvalidNoExperienceRange,
                        Errors = { "Start Experience Range must be less than End Experience Range" }
                    };
                }

                var job = await _context.Job.FirstOrDefaultAsync(j => j.Id == request.Id);
                if (job == null)
                {
                    return new UpdateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job Not Found" }
                    };
                }

                job.Title = request.Title;
                job.AdditionalInfo = request.AdditionalInfo;
                job.Department = request.Department;
                job.Director = request.Director;
                job.EndExperienceRange = request.EndExperienceRange;
                job.Email = request.Email;
                job.Price = request.Price;
                job.Price = request.Price;
                job.StartExperienceRange = request.StartExperienceRange;
                job.JobType = request.JobType;

                // Update structured job description if provided
                if (request.AboutThisJob != null)
                {
                    job.AboutThisJob = request.AboutThisJob;
                }
                if (request.Responsibilities != null)
                {
                    job.Responsibilities = JsonSerializer.Serialize(request.Responsibilities);
                }
                if (request.Qualifications != null)
                {
                    job.Qualifications = JsonSerializer.Serialize(request.Qualifications);
                }
                if (request.Benefits != null)
                {
                    job.Benefits = JsonSerializer.Serialize(request.Benefits);
                }

                _context.Job.Update(job);
                await _context.SaveChangesAsync();

                await _logger.LogAsync(
                     action: "Updated Job",
                     actionType: Domain.Common.ActivityLogActionType.Vacancy,
                     details: $"Updated job '{job.Title}'",
                     entityId: job.Id.ToString()
                 );

                return new UpdateJobCommandResult
                {
                    IsSuccess = true,
                    Id = job.Id,
                };
            }
            catch (Exception ex)
            {
                return new UpdateJobCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}