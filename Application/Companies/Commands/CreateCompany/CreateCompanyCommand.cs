using Application.Services.UserService;
using Application.Utilities.Models;
using Domain.Models;
using Domain.Identity;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using Application.Services.File;
using Application.Utilities.Contractors;

namespace Application.Companies.Commands.CreateCompany;

public record CreateCompanyCommandResult : BaseCommandResult
{
    public string Id { get; set; }
}

public record CreateCompanyCommand : IRequest<CreateCompanyCommandResult>
{
    // Company Information
    public string Name { get; set; }
    public string Domain { get; set; }
    public IFormFile? LogoFile { get; set; }
    public string Industry { get; set; }
    public string Size { get; set; }
    public string Address { get; set; }
    public string Website { get; set; }
    public string Description { get; set; }
}

public class CreateCompanyCommandHandler : IRequestHandler<CreateCompanyCommand, CreateCompanyCommandResult>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly IUserService _userService;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly AttachmentService _attachmentService;

    public CreateCompanyCommandHandler(
        Infrastructure.ApplicationDbContext context, 
        IUserService userService,
        UserManager<ApplicationUser> userManager,
        IFileService fileService)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
        _attachmentService = new AttachmentService(fileService);
    }

    public async Task<CreateCompanyCommandResult> Handle(CreateCompanyCommand request, CancellationToken cancellationToken)
    {
        try
        {
            // Validate required fields
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return new CreateCompanyCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { "Company name is required" }
                };
            }

            // Get current admin user
            var currentUser = await _userService.GetCurrentUserAsync();
            if (currentUser == null) 
            {
                 return new CreateCompanyCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.UnAuth,
                    Errors = new List<string> { "User not authenticated" }
                };
            }

            // Create Company entity
            var company = new Company
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Domain = request.Domain,
                LogoUrl = "/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png", // Default logo if not provided
                Industry = request.Industry,
                Size = request.Size,
                Address = request.Address,
                Website = request.Website,
                Description = request.Description,
                IsActive = false, // Must verify email and pay to activate
                CreatedDate = DateTime.UtcNow,
                CreatedById = currentUser.Id
            };

            _context.Companies.Add(company);
            await _context.SaveChangesAsync(cancellationToken);

            // Handle Logo Upload (after company ID is available)
            if (request.LogoFile != null && request.LogoFile.Length > 0)
            {
                var attachments = await _attachmentService.UploadFilesAsync(
                    Path.Combine("Companies", "Logos", company.Id.ToString()), 
                    new FormFileCollection { request.LogoFile });
                
                if (attachments.IsSuccess)
                {
                    company.LogoUrl = attachments.UploadFiles.Select(f => f.Url).FirstOrDefault("");
                    await _context.SaveChangesAsync(cancellationToken);
                }
            }

            // Link Current User to Company
            ApplicationUser userToUpdate = await _userManager.FindByIdAsync(currentUser.Id);
            
            if (userToUpdate != null)
            {
                userToUpdate.CompanyId = company.Id;
                var updateResult = await _userManager.UpdateAsync(userToUpdate);
                if (!updateResult.Succeeded)
                {
                    // Rollback company creation
                     _context.Companies.Remove(company);
                    await _context.SaveChangesAsync(cancellationToken);

                    return new CreateCompanyCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.Error,
                        Errors = updateResult.Errors.Select(e => e.Description).ToList()
                    };
                }
            }
          
            return new CreateCompanyCommandResult
            {
                IsSuccess = true,
                Id = company.Id.ToString()
            };
        }
        catch (Exception ex)
        {
            return new CreateCompanyCommandResult
            {
                IsSuccess = false,
                ErrorCode = Domain.Common.ErrorCode.Error,
                Errors = new List<string> { ex.Message }
            };
        }
    }
}
