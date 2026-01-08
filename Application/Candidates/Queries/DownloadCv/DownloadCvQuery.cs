using Application.Services.File;
using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;

namespace Application.Candidates.Queries.DownloadCv
{
    public record DownloadCvQueryResult : BaseCommandResult
    {
        public string CvUrl { get; set; }
        public string FileName { get; set; }
    }

    public record DownloadCvQuery : IRequest<DownloadCvQueryResult>
    {
    }

    public class DownloadCvQueryHandler : IRequestHandler<DownloadCvQuery, DownloadCvQueryResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly AttachmentService _attachmentService;
        private readonly UserManager<Domain.Identity.ApplicationUser> _userManager;

        public DownloadCvQueryHandler(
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

        public async Task<DownloadCvQueryResult> Handle(DownloadCvQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userId))
                {
                    return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "User not authenticated" } };
                }

                var candidate = await _context.Candidates
                    .Include(c => c.CandidateCv)
                    .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

                if (candidate == null || candidate.CandidateCv == null)
                {
                    return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "CV not found" } };
                }

                // Get file URL from AttachmentService
                var filesResult = await _attachmentService.GetFilesUrlAsync(candidate.CandidateCv.Id.ToString());
                
                if (!filesResult.IsSuccess || filesResult.Urls == null || !filesResult.Urls.Any())
                {
                     return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "CV file not found on server" } };
                }

                var cvUrl = filesResult.Urls.First();

                return new DownloadCvQueryResult
                {
                    IsSuccess = true,
                    CvUrl = cvUrl,
                    FileName = candidate.CandidateCv.FileName
                };
            }
            catch (Exception ex)
            {
                return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message } };
            }
        }
    }
}
