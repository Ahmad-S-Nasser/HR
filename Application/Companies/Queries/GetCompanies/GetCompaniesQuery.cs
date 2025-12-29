using Application.Utilities.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Domain.Common.Constants;

namespace Application.Companies.Queries.GetCompanies;

// DTO for List View
public class CompanyListItemDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public string Domain { get; set; }
    public string Industry { get; set; }
    public string Size { get; set; }
    public DateTime CreatedDate { get; set; }
}

public record GetCompaniesQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<CompanyListItemDto>>>
{
}

public class GetCompaniesQueryHandler : IRequestHandler<GetCompaniesQuery, BaseQueryResult<BasePaginatedList<CompanyListItemDto>>>
{
    private readonly Infrastructure.ApplicationDbContext _context;
    private readonly Application.Services.UserService.IUserService _userService;
    private readonly Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> _userManager;

    public GetCompaniesQueryHandler(Infrastructure.ApplicationDbContext context, Application.Services.UserService.IUserService userService, Microsoft.AspNetCore.Identity.UserManager<Domain.Identity.ApplicationUser> userManager)
    {
        _context = context;
        _userService = userService;
        _userManager = userManager;
    }

    public async Task<BaseQueryResult<BasePaginatedList<CompanyListItemDto>>> Handle(GetCompaniesQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var user = await _userService.GetCurrentUserAsync();
            if (user == null) return new BaseQueryResult<BasePaginatedList<CompanyListItemDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.UnAuth };

            var isAdmin = await _userManager.IsInRoleAsync(user, Roles.ADMIN);
            if (!isAdmin)
            {
                return new BaseQueryResult<BasePaginatedList<CompanyListItemDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.AccessDenied };
            }

            var query = _context.Companies.AsQueryable();

            // Project to DTO
            var count = await query.CountAsync(cancellationToken);
            var items = await query
                .OrderByDescending(x => x.CreatedDate)
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .Select(c => new CompanyListItemDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Domain = c.Domain,
                    Industry = c.Industry,
                    Size = c.Size,
                    CreatedDate = c.CreatedDate
                })
                .ToListAsync(cancellationToken);

            return new BaseQueryResult<BasePaginatedList<CompanyListItemDto>>
            {
                IsSuccess = true,
                Data = new BasePaginatedList<CompanyListItemDto>(items, count, request.PageNumber, request.PageSize)
            };
        }
        catch (Exception ex)
        {
             return new BaseQueryResult<BasePaginatedList<CompanyListItemDto>> { IsSuccess = false, ErrorCode = Domain.Common.ErrorCode.Error, Errors = { ex.Message }};
        }
    }
}
