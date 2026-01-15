using Application.Services.File;
using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Common.Constants;
using Microsoft.AspNetCore.Identity;

namespace Application.Candidates.Commands.UploadCv
{
    public record UploadCvCommandResult : BaseCommandResult
    {
        public string CvUrl { get; set; }
    }

    public record UploadCvCommand : IRequest<UploadCvCommandResult>
    {
        public IFormFile File { get; set; }
        public bool IsPublicCV { get; set; } = false;
    }

    public class UploadCvCommandHandler : IRequestHandler<UploadCvCommand, UploadCvCommandResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly AttachmentService _attachmentService;
        private readonly UserManager<Domain.Identity.ApplicationUser> _userManager;

        public UploadCvCommandHandler(
            ApplicationDbContext context, 
            LocalFiletService localFiletService, 
            IHttpContextAccessor httpContextAccessor,
            UserManager<Domain.Identity.ApplicationUser> userManager)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
            _attachmentService = new AttachmentService(localFiletService);
            _userManager = userManager;
        }

        public async Task<UploadCvCommandResult> Handle(UploadCvCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userId))
                {
                    return new UploadCvCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.UnAuth,
                        Errors = { "User not authenticated" }
                    };
                }

                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    return new UploadCvCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UserNotFound, Errors = { "User not found" } };
                }

                // Find or create Candidate
                var candidate = await _context.Candidates
                    .Include(c => c.CandidateCv)
                    .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

                if (candidate == null)
                {
                    candidate = new Candidate
                    {
                        Id = Guid.NewGuid(),
                        UserId = userId,
                        Name = user.Name,
                        Email = user.Email,
                        CreatedDate = DateTime.UtcNow, 
                        // Initialize other required fields if any
                        Match = "0%", // Default,

                    };
                    _context.Candidates.Add(candidate);
                }

                if (candidate.CandidateCv == null)
                {
                    candidate.CandidateCv = new CandidateCv
                    {
                        Id = Guid.NewGuid(),
                        CandidateId = candidate.Id,
                        JobTitle = "Candidate", // Default
                        Strengths = new List<string>(),
                        Weaknesses = new List<string>(),
                        Response = "",
                        IsPublic = request.IsPublicCV,
                    };
                    _context.CandidateCvs.Add(candidate.CandidateCv);
                }

                // Update basic metadata
                candidate.CandidateCv.FileName = request.File.FileName;

                // Validate File
                if (request.File == null || request.File.Length == 0)
                {
                    return new UploadCvCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.FieldRequired, Errors = { "No file uploaded" } };
                }

                // Cleanup old files before uploading new one?
                // Using AttachmentService to delete old files for this ID might be good practice if we only perform 1 CV per person.
                // But AttachmentService.DeleteFilesAsync(id) deletes the whole folder.
                // Let's do that to ensure clean state.
                await _attachmentService.DeleteFilesAsync(candidate.CandidateCv.Id.ToString());

                // Upload File
                // Storing under Uploads/{CandidateCvId}/
                var uploadResult = await _attachmentService.UploadFilesAsync(candidate.CandidateCv.Id.ToString(), new FormFileCollection { request.File });

                if (!uploadResult.IsSuccess)
                {
                    return new UploadCvCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = uploadResult.ErrorCode,
                        Errors = uploadResult.Errors
                    };
                }

                await _context.SaveChangesAsync(cancellationToken);

                return new UploadCvCommandResult
                {
                    IsSuccess = true,
                    CvUrl = uploadResult.UploadFiles.FirstOrDefault()?.Url
                };
            }
            catch (Exception ex)
            {
                return new UploadCvCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
