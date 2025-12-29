using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Application.Services.File;
using Application.Interviews.Commands.CreateInterview;

namespace Application.Interviews.Commands.UpdateInterview
{
    public record UpdateInterviewCommandResult : BaseCommandResult
    {
        public Guid Id { get; set; }
    }

    public record UpdateInterviewCommand : IRequest<UpdateInterviewCommandResult>
    {
        public Guid Id { get; set; }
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

    public class UpdateInterviewCommandHandler : IRequestHandler<UpdateInterviewCommand, UpdateInterviewCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly AttachmentService _attachmentService;

        public UpdateInterviewCommandHandler(ApplicationDbContext context, LocalFiletService localFiletService)
        {
            _context = context;
            _attachmentService = new AttachmentService(localFiletService);
        }

        public async Task<UpdateInterviewCommandResult> Handle(UpdateInterviewCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var interview = await _context.Interviews.FindAsync(request.Id);
                if (interview == null)
                {
                    return new UpdateInterviewCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Interview not found" }
                    };
                }

                interview.Title = request.Title;
                interview.JobId = request.JobId;
                interview.CandidateId = request.CandidateId;
                interview.Type = request.Type;
                interview.Round = request.Round;
                interview.ScheduledDate = request.ScheduledDate;
                interview.Duration = request.Duration;
                interview.PreparationNotes = request.PreparationNotes;
                interview.InterviewGuideUrl = request.InterviewGuideUrl;
                interview.EnableWebcamMonitoring = request.EnableWebcamMonitoring;
                interview.RequireIdVerification = request.RequireIdVerification;

                // Handle File Upload
                if (request.File != null && request.File.Length > 0)
                {
                    var attachments = await _attachmentService.UploadFilesAsync(Path.Combine("Interviews", "Guides", interview.Id.ToString()), new FormFileCollection { request.File });
                    interview.InterviewGuideUrl = attachments.IsSuccess ? attachments.UploadFiles.Select(f => f.Url).FirstOrDefault("") : interview.InterviewGuideUrl;
                }

                // Update Interviewers
                interview.Interviewers.Clear();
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

                _context.Interviews.Update(interview);
                await _context.SaveChangesAsync(cancellationToken);

                return new UpdateInterviewCommandResult
                {
                    IsSuccess = true,
                    Id = interview.Id
                };
            }
            catch (Exception ex)
            {
                return new UpdateInterviewCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
