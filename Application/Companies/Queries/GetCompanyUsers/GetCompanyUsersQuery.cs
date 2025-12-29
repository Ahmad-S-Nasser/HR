using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using Application.Utilities.Models;

namespace Application.Companies.Queries.GetCompanyUsers;

public class CompanyUserDto
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string PhoneNumber { get; set; }
    public IList<string> Roles { get; set; }
}

public record GetCompanyUsersQuery : IRequest<BaseQueryResult<List<CompanyUserDto>>>;

public class GetCompanyUsersQueryHandler : IRequestHandler<GetCompanyUsersQuery, BaseQueryResult<List<CompanyUserDto>>>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly Application.Services.UserService.IUserService _userService;
    private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

    public GetCompanyUsersQueryHandler(Infrastructure.ApplicationDbContext context, Application.Services.UserService.IUserService userService, Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
    }

    public async Task<BaseQueryResult<List<CompanyUserDto>>> Handle(GetCompanyUsersQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            if (currentUser == null) 
            {
                 return new BaseQueryResult<List<CompanyUserDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth, Errors = { "User not found" } };
            }

            // If user has no company, return empty list or error? Assuming context logic, likely empty list or Forbidden. 
            // In Admin scenario they might want to see users of a specific company? Current command doesn't support that.
            // Keeping logic same: view users of *my* company.
            if (currentUser.CompanyId == null) 
            {
                return new BaseQueryResult<List<CompanyUserDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "No company associated with user" } };
            }

            var users = await _context.Users
                .Where(u => u.CompanyId == currentUser.CompanyId)
                .OrderByDescending(u => u.CreatedDate)
                .ToListAsync(cancellationToken);

            var userDtos = new List<CompanyUserDto>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                userDtos.Add(new CompanyUserDto
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    PhoneNumber = user.PhoneNumber,
                    Roles = roles
                });
            }

            return new BaseQueryResult<List<CompanyUserDto>> { IsSuccess = true, Data = userDtos };
        }
        catch (Exception ex)
        {
            return new BaseQueryResult<List<CompanyUserDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message } };
        }
    }
}
