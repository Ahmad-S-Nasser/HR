using Application.Services.File;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Application.Interviews.Commands.CreateInterview
{
    public class InterviewerDto
    {
        public string Name { get; set; }
        public string Role { get; set; }
        public string Email { get; set; }
    }

    public record CreateInterviewCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record CreateInterviewCommand : IRequest<CreateInterviewCommandResult>
    {
        public string Title { get; set; }
        public Guid JobId { get; set; }
        public Guid CandidateId { get; set; }
        public InterviewType Type { get; set; }
        public InterviewRound Round { get; set; }
        public DateTime ScheduledDate { get; set; }
        public int Duration { get; set; }
        public string PreparationNotes { get; set; }
        public string InterviewGuideUrl { get; set; }
        public bool EnableWebcamMonitoring { get; set; }
        public bool RequireIdVerification { get; set; }
        public IFormFile File { get; set; }
        public List<InterviewerDto> Interviewers { get; set; }
    }

    public class CreateInterviewCommandHandler : IRequestHandler<CreateInterviewCommand, CreateInterviewCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly AttachmentService _attachmentService;

        public CreateInterviewCommandHandler(ApplicationDbContext context, LocalFiletService localFiletService)
        {
            _context = context;
            _attachmentService = new AttachmentService(localFiletService);
        }

        public async Task<CreateInterviewCommandResult> Handle(CreateInterviewCommand request, CancellationToken cancellationToken)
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
                    PreparationNotes = request.PreparationNotes,
                    InterviewGuideUrl = request.InterviewGuideUrl,
                    EnableWebcamMonitoring = request.EnableWebcamMonitoring,
                    RequireIdVerification = request.RequireIdVerification,
                    Status = InterviewStatus.Scheduled,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = "Admin" // TODO: Get from current user
                };

                // Handle File Upload
                if (request.File != null && request.File.Length > 0)
                {
                    var attachments = await _attachmentService.UploadFilesAsync(Path.Combine("Interviews", "Guides", interview.Id.ToString()), new FormFileCollection { request.File });
                    interview.InterviewGuideUrl = attachments.IsSuccess ? attachments.UploadFiles.Select(f => f.Url).FirstOrDefault("") : "";
                }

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

                return new CreateInterviewCommandResult
                {
                    IsSuccess = true,
                    Id = interview.Id
                };
            }
            catch (Exception ex)
            {
                return new CreateInterviewCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
