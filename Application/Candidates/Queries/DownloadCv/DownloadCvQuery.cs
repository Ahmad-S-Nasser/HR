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

    public record DownloadCvQuery(Guid? CandidateId = null) : IRequest<DownloadCvQueryResult>;

    public class DownloadCvQueryHandler : IRequestHandler<DownloadCvQuery, DownloadCvQueryResult>
    {
        private readonly ApplicationDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly AttachmentService _attachmentService;
        private readonly UserManager<Domain.Identity.ApplicationUser> _userManager;
        private readonly Application.Services.UserService.IUserService _userService;

        public DownloadCvQueryHandler(
            ApplicationDbContext context,
            LocalFiletService localFiletService,
            IHttpContextAccessor httpContextAccessor,
            UserManager<Domain.Identity.ApplicationUser> userManager,
            Application.Services.UserService.IUserService userService)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
            _attachmentService = new AttachmentService(localFiletService);
            _userManager = userManager;
            _userService = userService;
        }

        public async Task<DownloadCvQueryResult> Handle(DownloadCvQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var currentUser = await _userService.GetCurrentUserAsync();
                

                Domain.Models.Candidate? candidate = null;

                if (request.CandidateId.HasValue)
                {
                    candidate = await _context.Candidates
                        .Include(c => c.CandidateCv)
                        .Include(c => c.RankResult)
                            .ThenInclude(rr => rr.Job)
                                .ThenInclude(j => j.CreatedBy)
                        .FirstOrDefaultAsync(c => c.Id == request.CandidateId.Value, cancellationToken);
                        
                    if (candidate == null)
                    {
                        return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "Candidate not found" } };
                    }
                    
                    // Standardize access control using Guard Clauses
                    bool isPublic = candidate.CandidateCv != null && candidate.CandidateCv.IsPublic;

                    if (!isPublic)
                    {
                        // 1. Authentication Check
                        if (currentUser == null)
                        {
                            return new DownloadCvQueryResult 
                            { 
                                IsSuccess = false, 
                                ErrorCode = Domain.Common.ErrorCode.UnAuth, 
                                Errors = { "Authentication required for private CV" } 
                            };
                        }

                        // 2. Authorization Check (RBAC)
                        var isAdmin = await _userManager.IsInRoleAsync(currentUser, Domain.Common.Constants.Roles.ADMIN);
                        var jobCompanyId = candidate.RankResult?.Job?.CreatedBy?.CompanyId;

                        if (!isAdmin && currentUser.CompanyId != jobCompanyId)
                        {
                            return new DownloadCvQueryResult 
                            { 
                                IsSuccess = false, 
                                ErrorCode = Domain.Common.ErrorCode.AccessDenied, 
                                Errors = { "Access denied" } 
                            };
                        }
                    }
                }
                else
                {
                    // Candidate requesting their own CV
                    candidate = await _context.Candidates
                        .Include(c => c.CandidateCv)
                        .FirstOrDefaultAsync(c => c.UserId == currentUser.Id.ToString(), cancellationToken);
                }

                if (candidate == null || candidate.CandidateCv == null)
                {
                    return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "CV not found" } };
                }
                if (currentUser == null && !candidate.CandidateCv.IsPublic)
                {
                    return new DownloadCvQueryResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "You must be authenticated to access this CV" } };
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