using Application.Services.Email;
using Application.Services.File;
using Application.Services.Notification;
using Application.Utilities.Contractors;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.ManualCandidates.Commands.Create
{
    public record CreateManualCandidatesCommandResult : BaseCommandResult
    {
    }
    public record CreateManualCandidatesCommand : IRequest<CreateManualCandidatesCommandResult>
    {
        public string Name { get; init; }
        public string JobTitle { get; init; }
        public string Description { get; init; }
        public IFormFile CV { get; init; }
        public Guid JobId { get; set; }
    }

    public class CreateManualCandidatesCommandHandler : IRequestHandler<CreateManualCandidatesCommand, CreateManualCandidatesCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly AttachmentService _attachmentService;
        private readonly NotificationSender _notificationSender;

        public CreateManualCandidatesCommandHandler(ApplicationDbContext context, LocalFiletService localFiletService, EmailSender emailSender,IHttpContextAccessor httpContextAccessor)
        {
            this._context = context;
            this._httpContextAccessor = httpContextAccessor;
            this._attachmentService = new AttachmentService(localFiletService);
            this._notificationSender = new NotificationSender(emailSender);
        }
        public async Task<CreateManualCandidatesCommandResult> Handle(CreateManualCandidatesCommand request, CancellationToken cancellationToken)
        {
            try
            {

                if(!await _context.Job.AnyAsync(j => j.Id == request.JobId))
                {
                    return new CreateManualCandidatesCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.NotFound,
                        Errors = { "Job not found" }
                    };
                }
                var manualCandidate = new ManualCandidate
                {
                    Id = Guid.NewGuid(),
                    Name = request.Name,
                    JobTitle = request.JobTitle,
                    Description = request.Description,
                };

                if (request.CV != null && request.CV.Length > 0)
                {
                    var cvAttachments = await _attachmentService.UploadFilesAsync(Path.Combine("CVs", "manual", manualCandidate.Id.ToString()), new FormFileCollection { request.CV });
                    manualCandidate.CVURL = cvAttachments.IsSuccess ? cvAttachments.UploadFiles.Select(f => f.Url).FirstOrDefault("") : "";
                }
                else
                {
                    return new CreateManualCandidatesCommandResult
                    {
                        IsSuccess = false,
                        Errors = { "CV file is required." },
                        ErrorCode = Domain.Common.ErrorCode.FieldRequired
                    };
                }
                _context.ManualCandidates.Add(manualCandidate);
                var result = await _context.SaveChangesAsync(cancellationToken);
                if (result > 0)
                {
                    var userRequest = _httpContextAccessor.HttpContext.Request;
                    var baseUrl = $"{userRequest.Scheme}://{userRequest.Host}";
                    var fullCvUrl = $"{baseUrl}{manualCandidate.CVURL}";

                    // Build HTML body
                    var htmlBody = $@"
                                <html>
                                  <body style='font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;'>
                                    <div style='background-color: #ffffff; border-radius: 8px; padding: 20px; max-width: 600px; margin: auto; box-shadow: 0px 2px 5px rgba(0,0,0,0.1);'>
                                      <h2 style='color: #333333; text-align: center;'>Manual Candidate Submission</h2>
                                      <p style='color: #555555;'>Dear HR Team,</p>
                                      <p style='color: #555555;'>A new manual candidate has been submitted. Please find the details below:</p>
      
                                      <table style='width: 100%; border-collapse: collapse; margin-top: 15px;'>
                                        <tr>
                                          <td style='padding: 8px; border: 1px solid #ddd; background-color:#f9f9f9;'><strong>Name</strong></td>
                                          <td style='padding: 8px; border: 1px solid #ddd;'>{manualCandidate.Name}</td>
                                        </tr>
                                        <tr>
                                          <td style='padding: 8px; border: 1px solid #ddd; background-color:#f9f9f9;'><strong>Job Title</strong></td>
                                          <td style='padding: 8px; border: 1px solid #ddd;'>{manualCandidate.JobTitle}</td>
                                        </tr>
                                        <tr>
                                          <td style='padding: 8px; border: 1px solid #ddd; background-color:#f9f9f9;'><strong>Description</strong></td>
                                          <td style='padding: 8px; border: 1px solid #ddd;'>{manualCandidate.Description}</td>
                                        </tr>
                                        <tr>
                                          <td style='padding: 8px; border: 1px solid #ddd; background-color:#f9f9f9;'><strong>CV URL</strong></td>
                                          <td style='padding: 8px; border: 1px solid #ddd;'><a href='{fullCvUrl}' style='color:#1a73e8;'>Download CV</a></td>
                                        </tr>
                                      </table>

                                      <p style='color: #555555; margin-top: 20px;'>The CV file is also attached to this email for your convenience.</p>

                                      <hr style='margin: 20px 0; border: none; border-top: 1px solid #ddd;' />
                                      <p style='font-size: 12px; color: #777777; text-align: center;'>
                                        Sent by <strong>Qualidev HR System</strong><br/>
                                        © {DateTime.UtcNow.Year} Qualidev Software Solutions. All rights reserved.<br/>
                                        This email is intended for the HR department. If you are not the intended recipient, please delete it.
                                      </p>
                                    </div>
                                  </body>
                                </html>";

                    var plainTextBody =
                                $"New Manual Candidate Submitted\n" +
                                $"Name: {manualCandidate.Name}\n" +
                                $"Job Title: {manualCandidate.JobTitle}\n" +
                                $"Description: {manualCandidate.Description}\n" +
                                $"CV URL: {fullCvUrl}";
                    Console.WriteLine($"Sending email with attachment URL: {fullCvUrl}");
                    // Full physical path to attach
                    var physicalCvPath = Path.Combine("wwwroot", manualCandidate.CVURL.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));

                    await _notificationSender.SendEmailWithAttachmentAsync(
                        "amirghanem34@gmail.com",
                        "New Candidate",
                        htmlBody,
                        physicalCvPath, 
                        plainTextBody
                    );

                    return new CreateManualCandidatesCommandResult
                    {
                        IsSuccess = true,
                    };
                }

                else
                {
                    return new CreateManualCandidatesCommandResult
                    {
                        IsSuccess = false,
                        Errors = { "Failed to create manual candidate." },
                        ErrorCode = Domain.Common.ErrorCode.Error
                    };
                }


            }
            catch (Exception ex)
            {
                return new CreateManualCandidatesCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message },
                    ErrorCode = Domain.Common.ErrorCode.Error

                };
            }
        }
    }
}
