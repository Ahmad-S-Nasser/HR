using Application.Services.UserService;
using Application.Utilities.Models;
using Domain.Models;
using Domain.Identity;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using Application.Services.File;

namespace Application.Companies.Commands.CreateCompany;

public record CreateCompanyCommandResult : BaseCommandResult
{
    public string Id { get; set; }
    public string UserId { get; set; }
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
    
    // User Information (Company Admin)
    public string UserName { get; set; }
    public string UserEmail { get; set; }
    public string UserPassword { get; set; }
    public string UserPhoneNumber { get; set; }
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
        LocalFiletService localFiletService)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
        _attachmentService = new AttachmentService(localFiletService);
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

            if (string.IsNullOrWhiteSpace(request.UserEmail) || string.IsNullOrWhiteSpace(request.UserPassword))
            {
                return new CreateCompanyCommandResult
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = new List<string> { "User email and password are required" }
                };
            }

            // Get current admin user for audit trail
            var currentUser = await _userService.GetCurrentUserAsync();

            // Create Company entity
            var company = new Company
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Domain = request.Domain,
                LogoUrl = "", //Will be set after upload if file is provided
                Industry = request.Industry,
                Size = request.Size,
                Address = request.Address,
                Website = request.Website,
                Description = request.Description,
                IsActive = false, // Must verify email and pay to activate
                CreatedDate = DateTime.UtcNow,
                CreatedById = currentUser?.Id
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

            // Create or Link Company Admin User
            ApplicationUser newUser = await _userManager.FindByEmailAsync(request.UserEmail);
            
            if (newUser != null)
            {
                // If user exists, we only update their company if they don't have one or if they are the one creating it
                // For now, let's allow updating the existing user's company
                newUser.CompanyId = company.Id;
                var updateResult = await _userManager.UpdateAsync(newUser);
                if (!updateResult.Succeeded)
                {
                    return new CreateCompanyCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.Error,
                        Errors = updateResult.Errors.Select(e => e.Description).ToList()
                    };
                }
            }
            else
            {
                newUser = new ApplicationUser
                {
                    Id = Guid.NewGuid().ToString(),
                    Name = request.UserName ?? request.UserEmail.Split('@')[0],
                    Email = request.UserEmail,
                    UserName = request.UserEmail,
                    PhoneNumber = request.UserPhoneNumber,
                    CompanyId = company.Id,
                    EmailConfirmed = true,
                    LockoutEnabled = false
                };

                var result = await _userManager.CreateAsync(newUser, request.UserPassword);
                
                if (!result.Succeeded)
                {
                    // Rollback company creation if user creation fails
                    _context.Companies.Remove(company);
                    await _context.SaveChangesAsync(cancellationToken);
                    
                    return new CreateCompanyCommandResult
                    {
                        IsSuccess = false,
                        ErrorCode = Domain.Common.ErrorCode.Error,
                        Errors = result.Errors.Select(e => e.Description).ToList()
                    };
                }
            }

            // Ensure user has HR role
            if (!await _userManager.IsInRoleAsync(newUser, "HR"))
            {
                await _userManager.AddToRoleAsync(newUser, "HR");
            }

            return new CreateCompanyCommandResult
            {
                IsSuccess = true,
                Id = company.Id.ToString(),
                UserId = newUser.Id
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
