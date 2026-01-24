using MediatR;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Application.Services.UserService;
using Application.Utilities.Models;
using Application.Services.File;

namespace Application.Companies.Commands.UpdateCompany;


public record UpdateCompanyCommandResult : BaseCommandResult
{

}
public record UpdateCompanyCommand : IRequest<UpdateCompanyCommandResult>
{
    public Guid? Id { get; set; }
    public string Name { get; set; }
    public string Domain { get; set; }
    public IFormFile? LogoFile { get; set; }
    public string Industry { get; set; }
    public string Size { get; set; }
    public string Address { get; set; }
    public string Website { get; set; }
    public string Description { get; set; }
    public bool? IsActive { get; set; }
}

public class UpdateCompanyCommandHandler : IRequestHandler<UpdateCompanyCommand, UpdateCompanyCommandResult>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;
    private readonly IUserService _userService;
    private readonly AttachmentService _attachmentService;

    public UpdateCompanyCommandHandler(
        Infrastructure.ApplicationDbContext context, 
        Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager,
        IUserService userService,
        LocalFiletService localFiletService)
    {
        _context = context;
        _userManager = userManager;
        this._userService = userService;
        _attachmentService = new AttachmentService(localFiletService);
    }

    public async Task<UpdateCompanyCommandResult> Handle(UpdateCompanyCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var user = await _userService.GetCurrentUserAsync();
            if (user == null)
            {
                return new UpdateCompanyCommandResult
                {
                    IsSuccess = false,
                    Errors = new List<string> { "User not found." },
                    ErrorCode = Domain.Common.ErrorCode.NotFound
                };
            }

            Guid? companyIdToUpdate = user.CompanyId;

            if (request.Id.HasValue && request.Id.Value != Guid.Empty)
            {
                if (request.Id != user.CompanyId)
                {
                    var isAdmin = await _userManager.IsInRoleAsync(user, Domain.Common.Constants.Roles.ADMIN);
                    if (!isAdmin)
                    {
                         return new UpdateCompanyCommandResult
                         {
                             IsSuccess = false,
                             ErrorCode = Domain.Common.ErrorCode.AccessDenied,
                             Errors = new List<string> { "You are not authorized to update this company." }
                         };
                    }
                    companyIdToUpdate = request.Id;
                }
            }

            if (companyIdToUpdate == null) 
            {
                 return new UpdateCompanyCommandResult
{
                     IsSuccess = false,
                     ErrorCode = Domain.Common.ErrorCode.NotFound,
                     Errors = new List<string> { "No company associated with user." }
                 };
            }

            var company = await _context.Companies.FindAsync(new object[] { companyIdToUpdate }, cancellationToken);
            if (company == null) throw new KeyNotFoundException("Company not found.");

            // Handle Logo Upload
            if (request.LogoFile != null && request.LogoFile.Length > 0)
            {
                var attachments = await _attachmentService.UploadFilesAsync(
                    Path.Combine("Companies", "Logos", company.Id.ToString()), 
                    new FormFileCollection { request.LogoFile });
                
                if (attachments.IsSuccess)
                {
                    company.LogoUrl = attachments.UploadFiles.Select(f => f.Url).FirstOrDefault("");
                }
            }

            // Update fields
            company.Name = request.Name;
            company.Domain = request.Domain;
            company.Industry = request.Industry;
            company.Size = request.Size;
            company.Address = request.Address;
            company.Website = request.Website;
            company.Description = request.Description;

            if (request.IsActive.HasValue)
            {
                company.IsActive = request.IsActive.Value;
            }

            await _context.SaveChangesAsync(cancellationToken);

            return new UpdateCompanyCommandResult
            {
                IsSuccess = true,
            };
        }
        catch (Exception ex)
        {
            return new UpdateCompanyCommandResult
            {
                IsSuccess = false,
                Errors = new List<string> { ex.Message },
                ErrorCode = Domain.Common.ErrorCode.Error
            };
        }

       
    }
}
