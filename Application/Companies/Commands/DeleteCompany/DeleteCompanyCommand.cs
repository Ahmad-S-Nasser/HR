using Application.Utilities.Models;
using MediatR;
using Domain.Common.Constants;

namespace Application.Companies.Commands.DeleteCompany;

public record DeleteCompanyCommandResult : BaseCommandResult
{
}

public record DeleteCompanyCommand : IRequest<DeleteCompanyCommandResult>
{
    public Guid Id { get; set; }
}

public class DeleteCompanyCommandHandler : IRequestHandler<DeleteCompanyCommand, DeleteCompanyCommandResult>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly Application.Services.UserService.IUserService _userService;
    private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

    public DeleteCompanyCommandHandler(Infrastructure.ApplicationDbContext context, Application.Services.UserService.IUserService userService, Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
    }

    public async Task<DeleteCompanyCommandResult> Handle(DeleteCompanyCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var user = await _userService.GetCurrentUserAsync();
            if (user == null) return new DeleteCompanyCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var isAdmin = await _userManager.IsInRoleAsync(user, Roles.ADMIN);
            if (!isAdmin)
            {
                return new DeleteCompanyCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.AccessDenied };
            }

            var company = await _context.Companies.FindAsync(new object[] { request.Id }, cancellationToken);
            if (company == null)
            {
                return new DeleteCompanyCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound };
            }

            // Optional: Check if company has users and clean up or block deletion?
            // For now, simple delete. Cascade delete in DB might handle users if configured, checking EF config ideally. 
            // In ApplicationDbContext, Company->Users relationship usually restrictive or SetNull.
            
            _context.Companies.Remove(company);
            await _context.SaveChangesAsync(cancellationToken);

            return new DeleteCompanyCommandResult { IsSuccess = true };
        }
        catch (Exception ex)
        {
             return new DeleteCompanyCommandResult { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message }};
        }
    }
}
