using Application.Services.File;
using Application.Utilities.Models;
using Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;
using Domain.Identity;
using System.IdentityModel.Tokens.Jwt;

namespace Application.Common.User.Commands.UploadProfileImage
{
    public record UploadProfileImageCommandResult : BaseCommandResult
    {
        public string ImageUrl { get; set; }
    }

    public record UploadProfileImageCommand : IRequest<UploadProfileImageCommandResult>
    {
        public IFormFile Image { get; set; }
    }

    public class UploadProfileImageCommandHandler : IRequestHandler<UploadProfileImageCommand, UploadProfileImageCommandResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly AttachmentService _attachmentService;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UploadProfileImageCommandHandler(
            UserManager<ApplicationUser> userManager,
            LocalFiletService localFiletService,
            IHttpContextAccessor httpContextAccessor)
        {
            _userManager = userManager;
            _attachmentService = new AttachmentService(localFiletService);
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<UploadProfileImageCommandResult> Handle(UploadProfileImageCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var userId = _httpContextAccessor.HttpContext?.User?.FindFirstValue(JwtRegisteredClaimNames.Jti);
                if (string.IsNullOrEmpty(userId))
                {
                    return new UploadProfileImageCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.UnAuth,
                        Errors = { "User not authenticated" }
                    };
                }

                if (request.Image == null || request.Image.Length == 0)
                {
                    return new UploadProfileImageCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.FieldRequired,
                        Errors = { "No image uploaded" }
                    };
                }

                // Delete existing files in the profile folder to ensure only one current image exists (optional but cleaner)
                // Note: This deletes *all* files in the folder. If we store other things there, we should be careful.
                // Assuming "profiles/pic/{userId}" is dedicated to the profile image.
                await _attachmentService.DeleteFilesAsync(Path.Combine("profiles/pic", userId));

                // Upload new image
                var uploadResult = await _attachmentService.UploadFilesAsync(Path.Combine("profiles/pic", userId), new FormFileCollection { request.Image });

                if (!uploadResult.IsSuccess)
                {
                    return new UploadProfileImageCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = uploadResult.ErrorCode,
                        Errors = uploadResult.Errors
                    };
                }

                var imageUrl = uploadResult.UploadFiles.FirstOrDefault()?.Url;

                return new UploadProfileImageCommandResult
                {
                    IsSuccess = true,
                    ImageUrl = imageUrl
                };
            }
            catch (Exception ex)
            {
                return new UploadProfileImageCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
