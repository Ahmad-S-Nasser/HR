using Application.AI.Commands.GenerateJobDescription;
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

namespace Application.Jobs.Commands.CreateJob
{
    public record CreateJobCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
        public JobDescriptionContent? GeneratedDescription { get; set; }
    }

    public record CreateJobCommand : IRequest<CreateJobCommandResult>
    {
        public string Title { get; set; }
        
        // UI-friendly experience range format (e.g., "2-3", "5-8", "8+")
        public string? ExperienceRange { get; set; }
        
        // Legacy numeric properties (for backward compatibility)
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        
        [EmailAddress]
        public string? Email { get; set; }
        
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        
        [Precision(18, 2)]
        public decimal? Price { get; set; }

        // Structured Job Description (from AI generator or manual input)
        public string? AboutThisJob { get; set; }
        public List<string>? Responsibilities { get; set; }
        public List<string>? Qualifications { get; set; }
        public JobBenefits? Benefits { get; set; }
        public JobType JobType { get; set; } = JobType.FullTime;
    }

    public class JobBenefits
    {
        public List<string> HealthWellness { get; set; } = new();
        public List<string> WorkLifeBalance { get; set; } = new();
        public List<string> ProfessionalGrowth { get; set; } = new();
        public List<string> Financial { get; set; } = new();
    }

    public class CreateJobCommandHandler : IRequestHandler<CreateJobCommand, CreateJobCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMediator _mediator;
        private readonly IActivityLoggerService _logger;

        public CreateJobCommandHandler(ApplicationDbContext context, IMediator mediator, IActivityLoggerService logger)
        {
            this._context = context;
            this._mediator = mediator;
            this._logger = logger;
        }

        public async Task<CreateJobCommandResult> Handle(CreateJobCommand request, CancellationToken cancellationToken)
        {
            using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
            try
            {
                // Parse ExperienceRange if provided (UI format like "2-3" or "8+")
                if (!string.IsNullOrEmpty(request.ExperienceRange))
                {
                    var parts = request.ExperienceRange.Trim().Split('-');
                    if (parts.Length == 2)
                    {
                        // Format: "2-3"
                        if (double.TryParse(parts[0].Trim(), out double start) && 
                            double.TryParse(parts[1].Replace("+", "").Trim(), out double end))
                        {
                            request.StartExperienceRange = start;
                            request.EndExperienceRange = end;
                        }
                    }
                    else if (parts.Length == 1)
                    {
                        // Format: "8+" or single value
                        var value = parts[0].Replace("+", "").Trim();
                        if (double.TryParse(value, out double years))
                        {
                            request.StartExperienceRange = years;
                            request.EndExperienceRange = years + 100; // Set high max for "8+"
                        }
                    }
                }
                
                if (request.StartExperienceRange < 0)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return new CreateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.InvalidNoExperienceRange,
                        Errors = { "Start Experience Range must not be less than zero" }
                    };
                }
                if (request.EndExperienceRange < 0)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return new CreateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.InvalidNoExperienceRange,
                        Errors = { "End Experience Range must not be less than zero" }
                    };
                }
                if (request.EndExperienceRange < request.StartExperienceRange)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return new CreateJobCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.InvalidNoExperienceRange,
                        Errors = { "Start Experience Range must be less than End Experience Range" }
                    };
                }

                var job = new Job
                {
                    Title = request.Title,
                    AdditionalInfo = request.AdditionalInfo,
                    Department = request.Department,
                    Director = request.Director,
                    EndExperienceRange = request.EndExperienceRange,
                    Email = request.Email,
                    Price = request.Price,
                    StartExperienceRange = request.StartExperienceRange,
                    Status = JobStatus.Created,
                    EmailSubject = $"{request.Title.ToLower().Replace(" ", "-")}",
                    JobType = request.JobType
                };

                if (!string.IsNullOrEmpty(request.AboutThisJob) || 
                    request.Responsibilities?.Any() == true || 
                    request.Qualifications?.Any() == true ||
                    request.Benefits != null)
                {
                    job.AboutThisJob = request.AboutThisJob;
                    job.Responsibilities = request.Responsibilities != null 
                        ? JsonSerializer.Serialize(request.Responsibilities) 
                        : null;
                    job.Qualifications = request.Qualifications != null 
                        ? JsonSerializer.Serialize(request.Qualifications) 
                        : null;
                    job.Benefits = request.Benefits != null 
                        ? JsonSerializer.Serialize(request.Benefits) 
                        : null;
                }

                await _context.Job.AddAsync(job);
                await _context.SaveChangesAsync(cancellationToken);
                
                // Update EmailSubject with ID
                job.EmailSubject = $"{job.Title.ToLower().Replace(" ", "-")}-{job.Id}";
                _context.Job.Update(job);
                await _context.SaveChangesAsync(cancellationToken);
                
                await transaction.CommitAsync(cancellationToken);

                await _logger.LogAsync(
                    action: "Created Job",
                    actionType: Domain.Common.ActivityLogActionType.Vacancy,
                    details: $"Created job '{job.Title}'",
                    entityId: job.Id.ToString()
                );

                return new CreateJobCommandResult
                {
                    IsSuccess = true,
                    Id = job.Id,
                    GeneratedDescription = new JobDescriptionContent 
                    { 
                        AboutThisJob = job.AboutThisJob,
                        Responsibilities = request.Responsibilities,
                        Qualifications = request.Qualifications
                    }
                };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync(cancellationToken);
                return new CreateJobCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
