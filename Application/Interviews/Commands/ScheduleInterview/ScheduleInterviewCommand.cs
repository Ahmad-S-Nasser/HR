using Application.Services.ActivityLogger;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Interviews.Commands.ScheduleInterview
{
    public class InterviewerDto
    {
        public string Name { get; set; }
        public string Role { get; set; }
        public string Email { get; set; }
    }

    public record ScheduleInterviewCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record ScheduleInterviewCommand : IRequest<ScheduleInterviewCommandResult>
    {
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public Guid CandidateId { get; set; }
        public InterviewType Type { get; set; }
        public InterviewRound Round { get; set; }
        public DateTime ScheduledDate { get; set; }
        public int Duration { get; set; }
        public string? PreparationNotes { get; set; }
        public bool EnableWebcamMonitoring { get; set; }
        public bool RequireIdVerification { get; set; }
        public List<InterviewerDto> Interviewers { get; set; }
    }

    public class ScheduleInterviewCommandHandler : IRequestHandler<ScheduleInterviewCommand, ScheduleInterviewCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityLoggerService _logger;

        public ScheduleInterviewCommandHandler(ApplicationDbContext context, IActivityLoggerService logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<ScheduleInterviewCommandResult> Handle(ScheduleInterviewCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var interview = new Interview
                {
                    Id = Guid.NewGuid(),
                    Title = request.Title,
                    JobId = request.JobId,
                    CandidateId = request.CandidateId,
                    Type = request.Type,
                    Round = request.Round,
                    ScheduledDate = request.ScheduledDate,
                    Duration = request.Duration,
                    PreparationNotes = request.PreparationNotes ?? string.Empty,
                    InterviewGuideUrl = string.Empty,
                    EnableWebcamMonitoring = request.EnableWebcamMonitoring,
                    RequireIdVerification = request.RequireIdVerification,
                    Status = InterviewStatus.Scheduled,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = "Admin" // TODO: Get from current user
                };

                // Add interviewers
                if (request.Interviewers != null && request.Interviewers.Any())
                {
                    foreach (var interviewerDto in request.Interviewers)
                    {
                        interview.Interviewers.Add(new Interviewer
                        {
                            Id = Guid.NewGuid(),
                            Name = interviewerDto.Name,
                            Role = interviewerDto.Role,
                            Email = interviewerDto.Email
                        });
                    }
                }

                _context.Interviews.Add(interview);
                await _context.SaveChangesAsync(cancellationToken);

                await _logger.LogAsync(
                     action: "Scheduled Interview",
                     actionType: Domain.Common.ActivityLogActionType.Interview,
                     details: $"Scheduled interview for candidate '{request.CandidateId}'",
                     entityId: interview.Id.ToString()
                 );

                return new ScheduleInterviewCommandResult
                {
                    IsSuccess = true,
                    Id = interview.Id
                };
            }
            catch (Exception ex)
            {
                return new ScheduleInterviewCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
