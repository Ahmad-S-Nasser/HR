using AutoMapper;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Domain.Models;
using Application.Utilities.Models;

namespace Application.Companies.Queries.GetCompany;

public class CompanyDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public string Domain { get; set; }
    public string LogoUrl { get; set; }
    public string Industry { get; set; }
    public string Size { get; set; }
    public string Address { get; set; }
    public string Website { get; set; }
    public string Description { get; set; }
}

public record GetCompanyQuery : IRequest<BaseQueryResult<CompanyDto>>
{
    public Guid? Id { get; set; }
}

public class GetCompanyQueryHandler : IRequestHandler<GetCompanyQuery, BaseQueryResult<CompanyDto>>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly Application.Services.UserService.IUserService _userService;
    private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

    public GetCompanyQueryHandler(Infrastructure.ApplicationDbContext context, Application.Services.UserService.IUserService userService, Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
    }

    public async Task<BaseQueryResult<CompanyDto>> Handle(GetCompanyQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var user = await _userService.GetCurrentUserAsync();
            if (user == null) 
            {
                return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "User not found" } };
            }

            Guid? companyIdToFetch = user.CompanyId;

            if (request.Id.HasValue && request.Id.Value != Guid.Empty)
            {
                if (request.Id != user.CompanyId)
                {
                    var isAdmin = await _userManager.IsInRoleAsync(user, Domain.Common.Constants.Roles.ADMIN);
                    if (!isAdmin)
                    {
                        return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.AccessDenied, Errors = { "Access denied" } };
                    }
                    companyIdToFetch = request.Id;
                }
            }

            if (companyIdToFetch == null) 
            {
                 // User has no company and didn't request one (or requested one but logic failed).
                 // Logic implies if they are normal user they just want their own. If they don't have one, return null/empty?
                 // Let's return NotFound if they expect a company.
                 return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "No company associated with user." } };
            }

            var company = await _context.Companies.FindAsync(new object[] { companyIdToFetch }, cancellationToken);
            if (company == null)
            {
                return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "Company not found." } };
            }

            var dto = new CompanyDto
            {
                Id = company.Id,
                Name = company.Name,
                Domain = company.Domain,
                LogoUrl = company.LogoUrl,
                Industry = company.Industry,
                Size = company.Size,
                Address = company.Address,
                Website = company.Website,
                Description = company.Description
            };

            return new BaseQueryResult<CompanyDto> { IsSuccess = true, Data = dto };
        }
        catch (Exception ex)
        {
            return new BaseQueryResult<CompanyDto> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message } };
        }
    }
}
