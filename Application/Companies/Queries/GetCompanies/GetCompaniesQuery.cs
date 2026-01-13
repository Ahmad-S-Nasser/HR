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
    public string Description { get; set; }
    public string LogoUrl { get; set; }
    public int OpenRoles { get; set; }
    public int HiredCount { get; set; }
    public double Rating { get; set; }
    public bool IsActive { get; set; }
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
                    CreatedDate = c.CreatedDate,
                    Description = c.Description,
                    LogoUrl = c.LogoUrl,
                    IsActive = c.IsActive,
                    OpenRoles = _context.Job.Count(j => j.Status == Domain.Models.JobStatus.Published && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == c.Id)),
                    HiredCount = _context.JobApplications.Count(a => a.Status == Domain.Models.JobApplicationStatus.Accepted && _context.Job.Any(j => j.Id == a.JobId && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == c.Id))),
                    Rating = Math.Min(5.0, 3.5 + 
                        (_context.Job.Count(j => j.Status == Domain.Models.JobStatus.Published && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == c.Id)) * 0.1) +
                        (_context.JobApplications.Count(a => _context.Job.Any(j => j.Id == a.JobId && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == c.Id))) * 0.02) +
                        (_context.Interviews.Count(i => _context.Job.Any(j => j.Id == i.JobId && _context.Users.Any(u => u.Id == j.CreatedById && u.CompanyId == c.Id))) * 0.05)
                    )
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
