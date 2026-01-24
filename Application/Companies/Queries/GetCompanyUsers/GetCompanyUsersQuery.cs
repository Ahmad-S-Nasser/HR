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

    public DateTime CreatedAt { get; set; }  
    public IList<string> Roles { get; set; }
}

public record GetCompanyUsersQuery : IRequest<BaseQueryResult<List<CompanyUserDto>>>
{
    public string? Role { get; set; }
}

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

            // If user has no company, return error unless they are an Admin
            if (currentUser.CompanyId == null) 
            {
                var isAdmin = await _userManager.IsInRoleAsync(currentUser, Domain.Common.Constants.Roles.ADMIN);
                if (!isAdmin)
                {
                    return new BaseQueryResult<List<CompanyUserDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.NotFound, Errors = { "No company associated with user" } };
                }
                
                // For Admin without a company, show ALL users or just return empty? 
                // Let's show all users for Admin if they don't have a specific company context.
                var allUsers = await _context.Users
                    .OrderByDescending(u => u.CreatedDate)
                    .ToListAsync(cancellationToken);
                
                var adminUserDtos = new List<CompanyUserDto>();
                foreach (var user in allUsers)
                {
                    var roles = await _userManager.GetRolesAsync(user);
                    
                    if (!string.IsNullOrEmpty(request.Role) && !roles.Contains(request.Role))
                    {
                        continue;
                    }

                    adminUserDtos.Add(new CompanyUserDto
                    {
                        Id = user.Id,
                        Name = user.Name,
                        Email = user.Email,
                        PhoneNumber = user.PhoneNumber,
                        CreatedAt = user.CreatedDate,
                        Roles = roles
                    });
                }
                return new BaseQueryResult<List<CompanyUserDto>> { IsSuccess = true, Data = adminUserDtos };
            }

            var usersQuery = _context.Users.AsQueryable();

            if (currentUser.CompanyId != null)
            {
                usersQuery = usersQuery.Where(u => u.CompanyId == currentUser.CompanyId);
            }
            // else: Admin without company sees all users, already handled by query logic

            var users = await usersQuery
                .OrderByDescending(u => u.CreatedDate)
                .ToListAsync(cancellationToken);

            var userDtos = new List<CompanyUserDto>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                
                // Filter by role if specified
                if (!string.IsNullOrEmpty(request.Role) && !roles.Contains(request.Role))
                {
                    continue;
                }

                userDtos.Add(new CompanyUserDto
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    PhoneNumber = user.PhoneNumber,
                    CreatedAt = user.CreatedDate,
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
